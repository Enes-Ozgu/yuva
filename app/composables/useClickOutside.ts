import { onBeforeUnmount, onMounted, type Ref } from 'vue'

export function useClickOutside(target: Ref<HTMLElement | null>, handler: (e: PointerEvent) => void): void {
  const listener = (e: PointerEvent): void => {
    const el = target.value
    if (el && !el.contains(e.target as Node)) handler(e)
  }
  onMounted(() => document.addEventListener('pointerdown', listener))
  onBeforeUnmount(() => document.removeEventListener('pointerdown', listener))
}
