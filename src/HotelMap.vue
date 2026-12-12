<script setup lang="ts">
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { onMounted, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { hotelLink } from './search'
import { money, type Hotel } from './catalog'

const props = defineProps<{ hotels: Hotel[] }>()
const el = ref<HTMLElement>()

const route = useRoute()
const router = useRouter()
let map: L.Map

const markers = L.layerGroup()

function draw() {
  markers.clearLayers()
  const bounds = L.latLngBounds([])

  for (const h of props.hotels) {
    const point = L.latLng(h.lat, h.lng)
    bounds.extend(point)
    L.marker(point, {
      title: h.name,
      icon: L.divIcon({ className: 'marker', html: money(h.price), iconSize: [78, 30] }),
    })
      .addTo(markers)
      .on('click', () => router.push(hotelLink(h.id, route.query, route.path === '/favorites')))
  }
  map.fitBounds(bounds, { maxZoom: 13, padding: [50, 50] })
}

onMounted(() => {
  map = L.map(el.value!, { zoomControl: false })
  L.control.zoom({ zoomInTitle: 'Приблизить', zoomOutTitle: 'Отдалить' }).addTo(map)
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(map)
  markers.addTo(map)
  draw()
})

watch(() => props.hotels, draw)
onBeforeUnmount(() => map.remove())
</script>

<template><div ref="el" class="map"></div></template>
