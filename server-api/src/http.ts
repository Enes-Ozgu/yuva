import type { NextFunction, Request, Response } from 'express'
import type { ApiErrorBody, ApiErrorCode, ApiResponse, PaginationMeta } from '#shared/types'

export class HttpError extends Error {
  readonly status: number
  readonly code: ApiErrorCode

  constructor(status: number, code: ApiErrorCode, message: string) {
    super(message)
    this.name = 'HttpError'
    this.status = status
    this.code = code
  }
}

export const badRequest = (message: string): HttpError => new HttpError(400, 'BAD_REQUEST', message)
export const notFound = (message: string): HttpError => new HttpError(404, 'NOT_FOUND', message)

export function routeParam(val: string | string[] | undefined): string {
  if (Array.isArray(val)) return val[0] ?? ''
  return val ?? ''
}

function firstQueryValue(raw: unknown): string | undefined {
  if (raw === undefined || raw === null) return undefined
  if (Array.isArray(raw)) {
    const first = raw[0]
    return typeof first === 'string' ? first : undefined
  }
  return typeof raw === 'string' ? raw : undefined
}

export function parseString(raw: unknown): string | undefined {
  const value = firstQueryValue(raw)?.trim()
  return value ? value : undefined
}

export function parseIntParam(
  raw: unknown,
  name: string,
  opts?: { min?: number; max?: number },
): number | undefined {
  const value = parseString(raw)
  if (value === undefined) return undefined
  if (!/^-?\d+$/.test(value)) {
    throw badRequest(`'${name}' geçerli bir tam sayı olmalıdır.`)
  }
  const num = Number(value)
  if (!Number.isSafeInteger(num)) {
    throw badRequest(`'${name}' geçerli bir tam sayı olmalıdır.`)
  }
  if (opts?.min !== undefined && num < opts.min) {
    throw badRequest(`'${name}' en az ${opts.min} olmalıdır.`)
  }
  if (opts?.max !== undefined && num > opts.max) {
    throw badRequest(`'${name}' en fazla ${opts.max} olmalıdır.`)
  }
  return num
}

export function parseNumberParam(
  raw: unknown,
  name: string,
  opts?: { min?: number; max?: number },
): number | undefined {
  const value = parseString(raw)
  if (value === undefined) return undefined
  const num = Number(value)
  if (!Number.isFinite(num)) {
    throw badRequest(`'${name}' geçerli bir sayı olmalıdır.`)
  }
  if (opts?.min !== undefined && num < opts.min) {
    throw badRequest(`'${name}' en az ${opts.min} olmalıdır.`)
  }
  if (opts?.max !== undefined && num > opts.max) {
    throw badRequest(`'${name}' en fazla ${opts.max} olmalıdır.`)
  }
  return num
}

export function parseBooleanParam(raw: unknown, name: string): boolean | undefined {
  const value = parseString(raw)?.toLowerCase()
  if (value === undefined) return undefined
  if (value === 'true' || value === '1') return true
  if (value === 'false' || value === '0') return false
  throw badRequest(`'${name}' geçerli bir mantıksal değer (true/false) olmalıdır.`)
}

export function parseDateParam(raw: unknown, name: string): string | undefined {
  const value = parseString(raw)
  if (value === undefined) return undefined
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw badRequest(`'${name}' YYYY-AA-GG biçiminde geçerli bir tarih olmalıdır.`)
  }
  const [yearStr, monthStr, dayStr] = value.split('-')
  const year = Number(yearStr)
  const month = Number(monthStr)
  const day = Number(dayStr)
  const d = new Date(year, month - 1, day)
  if (d.getFullYear() !== year || d.getMonth() !== month - 1 || d.getDate() !== day) {
    throw badRequest(`'${name}' geçerli bir takvim tarihi olmalıdır.`)
  }
  return value
}

export function parseEnumParam<T extends string>(
  raw: unknown,
  name: string,
  allowed: readonly T[],
): T | undefined {
  const value = parseString(raw)
  if (value === undefined) return undefined
  if (!(allowed as readonly string[]).includes(value)) {
    throw badRequest(`'${name}' geçersiz değer: '${value}'.`)
  }
  return value as T
}

export function parseCsvEnumParam<T extends string>(
  raw: unknown,
  name: string,
  allowed: readonly T[],
): T[] | undefined {
  const value = parseString(raw)
  if (value === undefined) return undefined
  const parts = value
    .split(',')
    .map((part) => part.trim())
    .filter((part) => part.length > 0)
  if (parts.length === 0) return undefined
  for (const part of parts) {
    if (!(allowed as readonly string[]).includes(part)) {
      throw badRequest(`'${name}' içinde geçersiz değer: '${part}'.`)
    }
  }
  return Array.from(new Set(parts)) as T[]
}

export function parsePagination(
  query: Record<string, unknown>,
  defaultLimit = 20,
): { page: number; limit: number } {
  const page = parseIntParam(query.page, 'page', { min: 1 }) ?? 1
  const limit = parseIntParam(query.limit, 'limit', { min: 1, max: 200 }) ?? defaultLimit
  return { page, limit }
}

export function paginate<T>(
  items: readonly T[],
  page: number,
  limit: number,
): { data: T[]; meta: PaginationMeta } {
  const total = items.length
  const totalPages = Math.ceil(total / limit)
  const start = (page - 1) * limit
  return {
    data: items.slice(start, start + limit),
    meta: { page, limit, total, totalPages },
  }
}

export function sendOk<T>(res: Response, data: T, meta?: PaginationMeta): void {
  const body: ApiResponse<T> = meta ? { data, meta } : { data }
  res.json(body)
}

export function notFoundMiddleware(_req: Request, res: Response): void {
  const body: ApiErrorBody = {
    error: {
      code: 'NOT_FOUND',
      message: 'İstenen uç nokta bulunamadı.',
    },
  }
  res.status(404).json(body)
}

export function errorMiddleware(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof HttpError) {
    const body: ApiErrorBody = {
      error: {
        code: err.code,
        message: err.message,
      },
    }
    res.status(err.status).json(body)
    return
  }

  if (err && typeof err === 'object') {
    const statusLike = err as { status?: unknown; statusCode?: unknown }
    const status =
      typeof statusLike.status === 'number'
        ? statusLike.status
        : typeof statusLike.statusCode === 'number'
          ? statusLike.statusCode
          : undefined
    if (status !== undefined && status >= 400 && status <= 499) {
      const body: ApiErrorBody = {
        error: {
          code: 'BAD_REQUEST',
          message: 'Geçersiz istek.',
        },
      }
      res.status(400).json(body)
      return
    }
  }

  console.error('[server-api] Internal error:', err)
  const body: ApiErrorBody = {
    error: {
      code: 'INTERNAL',
      message: 'Beklenmeyen bir sunucu hatası oluştu.',
    },
  }
  res.status(500).json(body)
}
