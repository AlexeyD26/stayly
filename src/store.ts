import { ref, reactive, watch } from 'vue'
import { defineStore } from 'pinia'
import { day } from './catalog'
export interface Trip {
  id: string
  hotel: number
  start: string
  end: string
  guests: number
  room: string
  total: number
  cancelled: boolean
}
export const useStay = defineStore('stay', () => {
  const search = reactive({ city: '', start: day(1), end: day(4), guests: 2 })
  const saved = ref<number[]>(JSON.parse(localStorage.getItem('saved') || '[]'))
  const trips = ref<Trip[]>(JSON.parse(localStorage.getItem('trips') || '[]'))
  watch(saved, (v) => localStorage.setItem('saved', JSON.stringify(v)), { deep: true })
  watch(trips, (v) => localStorage.setItem('trips', JSON.stringify(v)), { deep: true })
  function toggle(id: number) {
    saved.value = saved.value.includes(id)
      ? saved.value.filter((x) => x !== id)
      : [...saved.value, id]
  }
  return { search, saved, trips, toggle }
})
