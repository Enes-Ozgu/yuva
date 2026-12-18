import express, { type Express } from 'express'
import cors from 'cors'
import { repository, type CatalogRepository } from './repository'
import { errorMiddleware, notFoundMiddleware } from './http'
import { createListingsRouter } from './routes/listings'
import { createCatalogRouter } from './routes/catalog'

export function createApp(repo: CatalogRepository = repository): Express {
  const app = express()
  app.disable('x-powered-by')

  const rawOrigins = process.env.CORS_ORIGIN ?? 'http://localhost:3000'
  const allowedOrigins = rawOrigins
    .split(',')
    .map((o) => o.trim())
    .filter((o) => o.length > 0)

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, true)
          return
        }
        callback(null, false)
      },
      methods: ['GET', 'HEAD', 'OPTIONS'],
    }),
  )

  app.use('/api', createListingsRouter(repo))
  app.use('/api', createCatalogRouter(repo))

  app.use(notFoundMiddleware)
  app.use(errorMiddleware)

  return app
}
