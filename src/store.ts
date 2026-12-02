import { user } from './auth'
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

  function key(name: string) {
    return user.value ? name + ':' + user.value.id : name
  }

  const saved = ref<number[]>([])
  const trips = ref<Trip[]>([])

  watch(
    () => user.value?.id,
    () => {
      saved.value = JSON.parse(localStorage.getItem(key('saved')) || '[]')
      trips.value = JSON.parse(localStorage.getItem(key('trips')) || '[]')
    },
    { immediate: true, flush: 'sync' },
  )

  watch(saved, (v) => localStorage.setItem(key('saved'), JSON.stringify(v)), {
    deep: true,
    flush: 'sync',
  })

  watch(trips, (v) => localStorage.setItem(key('trips'), JSON.stringify(v)), {
    deep: true,
    flush: 'sync',
  })

  function toggle(id: number) {
    saved.value = saved.value.includes(id)
      ? saved.value.filter((x) => x !== id)
      : [...saved.value, id]
  }

  return { search, saved, trips, toggle }
})
