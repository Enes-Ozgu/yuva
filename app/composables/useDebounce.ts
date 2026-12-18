import { onScopeDispose, ref, toValue, watch, type MaybeRefOrGetter, type Ref } from 'vue'

/** Verilen reaktif değeri belirtilen milisaniye kadar geciktirerek (debounce) döndürür. */
export function useDebounce<T>(source: MaybeRefOrGetter<T>, delay = 250): Ref<T> {
  const debounced = ref(toValue(source)) as Ref<T>
  let timer: ReturnType<typeof setTimeout> | undefined

  watch(
    () => toValue(source),
    (next) => {
      if (timer) clearTimeout(timer)
      timer = setTimeout(() => {
        debounced.value = next
      }, delay)
    },
  )

  onScopeDispose(() => {
    if (timer) clearTimeout(timer)
  })

  return debounced
}
