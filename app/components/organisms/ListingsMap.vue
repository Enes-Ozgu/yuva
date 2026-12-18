<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import type * as Leaflet from 'leaflet'
import type { Listing } from '#shared/types'
import { formatPrice } from '#shared/utils/format'
import { photosReady } from '~/services/hydratePhotos'

const props = withDefaults(defineProps<{ listings: Listing[]; activeId?: string | null; single?: boolean; zoom?: number }>(), {
  activeId: null,
  single: false,
  zoom: 13,
})
const emit = defineEmits<{ select: [id: string] }>()

const el = ref<HTMLElement | null>(null)
const map = shallowRef<Leaflet.Map | null>(null)
const markers = new Map<string, Leaflet.Marker>()
let L: typeof Leaflet | null = null
let homeIcon: Leaflet.DivIcon | null = null
let unmounted = false

const priceIcon = (leaflet: typeof Leaflet, l: Listing, active: boolean): Leaflet.DivIcon =>
  leaflet.divIcon({
    className: '',
    html: `<div class="price-marker ${active ? 'is-active' : ''}">${formatPrice(l.pricePerNight)}</div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  })

function render(): void {
  const m = map.value
  const leaflet = L
  if (!m || !leaflet) return
  markers.forEach((mk) => mk.remove())
  markers.clear()
  props.listings.forEach((l) => {
    const mk = leaflet.marker([l.coords.lat, l.coords.lng], {
      icon: props.single && homeIcon ? homeIcon : priceIcon(leaflet, l, l.id === props.activeId),
      riseOnHover: true,
    }).addTo(m)
    if (!props.single) {
      mk.bindPopup(
        `<a href="/rooms/${l.id}" style="display:block;width:220px;color:inherit;text-decoration:none">
          <img src="${l.images[0]}" alt="" style="width:100%;height:140px;object-fit:cover;border-radius:10px"/>
          <div style="padding:8px 2px 0;font-weight:600">${l.city}, ${l.country}</div>
          <div style="padding:0 2px;color:#6a6a6a">${l.subtitle}</div>
          <div style="padding:4px 2px 0"><b>${formatPrice(l.pricePerNight)}</b> gece</div>
        </a>`,
        { closeButton: false, offset: [0, -6] },
      )
      mk.on('click', () => emit('select', l.id))
    }
    markers.set(l.id, mk)
  })
  if (props.listings.length) {
    const bounds = leaflet.latLngBounds(props.listings.map((l) => [l.coords.lat, l.coords.lng] as [number, number]))
    if (props.single || props.listings.length === 1) m.setView(bounds.getCenter(), props.zoom)
    else m.fitBounds(bounds, { padding: [48, 48], maxZoom: 12 })
  }
}

onMounted(async () => {
  if (!el.value) return
  const mod = await import('leaflet')
  if (unmounted || !el.value) return
  const leaflet = mod.default ?? mod
  L = leaflet
  homeIcon = leaflet.divIcon({
    className: '',
    html: `<div style="width:56px;height:56px;border-radius:9999px;background:rgba(255,56,92,.18);display:grid;place-items:center"><div style="width:40px;height:40px;border-radius:9999px;background:#FF385C;display:grid;place-items:center;color:#fff"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg></div></div>`,
    iconSize: [56, 56],
    iconAnchor: [28, 28],
  })
  map.value = leaflet.map(el.value, { zoomControl: false, scrollWheelZoom: !props.single, attributionControl: true }).setView([39, 35], 5)
  leaflet.control.zoom({ position: 'topright' }).addTo(map.value)
  leaflet.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> katkıda bulunanlar',
    maxZoom: 19,
  }).addTo(map.value)
  render()
})

watch(() => props.listings.map((l) => l.id).join(), render)
watch(photosReady, render)
watch(
  () => props.activeId,
  (id, prev) => {
    const leaflet = L
    if (props.single || !leaflet) return
    ;[id, prev].forEach((x) => {
      const l = props.listings.find((y) => y.id === x)
      const mk = x ? markers.get(x) : undefined
      if (l && mk) {
        mk.setIcon(priceIcon(leaflet, l, x === id))
        mk.setZIndexOffset(x === id ? 1000 : 0)
      }
    })
  },
)

onBeforeUnmount(() => {
  unmounted = true
  map.value?.remove()
})
defineExpose({ invalidate: () => map.value?.invalidateSize() })
</script>

<template>
  <div ref="el" class="h-full w-full" />
</template>
