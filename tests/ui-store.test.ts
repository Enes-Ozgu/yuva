import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useUiStore } from '~/stores/ui'

describe('useUiStore toast tekilleştirme', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('aynı tür ve mesajdaki ikinci bildirimi eklemez', () => {
    const ui = useUiStore()
    ui.toast('Sunucuya ulaşılamadı.', 'error')
    ui.toast('Sunucuya ulaşılamadı.', 'error')

    expect(ui.toasts).toHaveLength(1)
    expect(ui.toasts[0]?.message).toBe('Sunucuya ulaşılamadı.')
    expect(ui.toasts[0]?.kind).toBe('error')
  })

  it('farklı türde veya farklı mesajda bildirimleri ekler', () => {
    const ui = useUiStore()
    ui.toast('Bağlantı uyarısı', 'error')
    ui.toast('Bağlantı uyarısı', 'info')
    ui.toast('Başka bir hata', 'error')

    expect(ui.toasts).toHaveLength(3)
  })

  it('önceki bildirim kapandıktan sonra aynı bildirimi yeniden ekler', () => {
    const ui = useUiStore()
    ui.toast('Kayıt başarısız.', 'error', 2000)
    expect(ui.toasts).toHaveLength(1)

    vi.advanceTimersByTime(2000)
    expect(ui.toasts).toHaveLength(0)

    ui.toast('Kayıt başarısız.', 'error', 2000)
    expect(ui.toasts).toHaveLength(1)

    const current = ui.toasts[0]
    expect(current).toBeDefined()
    if (current) ui.dismiss(current.id)
    expect(ui.toasts).toHaveLength(0)

    ui.toast('Kayıt başarısız.', 'error')
    expect(ui.toasts).toHaveLength(1)
  })
})
