import { toValue, type MaybeRefOrGetter } from 'vue'

export interface PageSeoOptions {
  title: MaybeRefOrGetter<string>
  description: MaybeRefOrGetter<string>
  image?: MaybeRefOrGetter<string | undefined>
  type?: MaybeRefOrGetter<'website' | 'article'>
}

const SITE_NAME = 'Yuva'

export function usePageSeo(options: PageSeoOptions): void {
  const resolvedTitle = (): string => {
    const raw = toValue(options.title).trim()
    if (!raw) return SITE_NAME
    return raw.includes(SITE_NAME) ? raw : `${raw} - ${SITE_NAME}`
  }

  useSeoMeta({
    title: resolvedTitle,
    description: () => toValue(options.description),
    ogTitle: resolvedTitle,
    ogDescription: () => toValue(options.description),
    ogType: () => toValue(options.type) ?? 'website',
    ogImage: () => toValue(options.image),
    ogLocale: 'tr_TR',
    ogSiteName: SITE_NAME,
    twitterCard: () => (toValue(options.image) ? 'summary_large_image' : 'summary'),
  })
}
