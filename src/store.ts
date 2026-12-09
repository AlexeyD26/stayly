import { ref, watch } from 'vue'
import { defineStore } from 'pinia'

import { user } from './auth'
import * as cloud from './cloud'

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

function guestProfile() {
  return {
    saved: JSON.parse(localStorage.getItem('saved') || '[]') as number[],
    trips: JSON.parse(localStorage.getItem('trips') || '[]') as Trip[],
  }
}

export const useStay = defineStore('stay', () => {
  const saved = ref<number[]>([])
  const trips = ref<Trip[]>([])
  const busy = ref(false)
  const error = ref('')
  let revision = 0

  async function refresh() {
    const current = ++revision
    const owner = user.value?.id

    busy.value = true
    error.value = ''
    saved.value = []
    trips.value = []

    try {
      const data = owner ? await cloud.loadProfile(owner) : guestProfile()
      if (current !== revision) return

      saved.value = data.saved
      trips.value = data.trips
    } catch {
      if (current === revision) error.value = 'Не удалось загрузить поездки и избранное.'
    } finally {
      if (current === revision) busy.value = false
    }
  }

  watch(() => user.value?.id, refresh, { immediate: true, flush: 'sync' })

  async function save(change: () => Promise<void>) {
    if (busy.value || error.value) return false

    const current = revision
    busy.value = true

    try {
      await change()
      return current === revision
    } catch (reason) {
      if (current !== revision) return false

      const code = (reason as { code?: string })?.code
      error.value =
        code === '23P01'
          ? 'Уже есть бронь на эти даты. Обновите список поездок.'
          : 'Не удалось сохранить изменения. Обновите данные и повторите попытку.'
      return false
    } finally {
      if (current === revision) busy.value = false
    }
  }

  function toggle(id: number) {
    return save(async () => {
      const add = !saved.value.includes(id)
      const next = add ? [...saved.value, id] : saved.value.filter((x) => x !== id)
      const current = revision

      if (user.value) await cloud.setFavorite(id, add)
      else localStorage.setItem('saved', JSON.stringify(next))

      if (current === revision) saved.value = next
    })
  }

  function book(trip: Trip) {
    return save(async () => {
      const current = revision
      const record = user.value ? await cloud.createTrip(trip) : trip
      if (current !== revision) return

      const next = [record, ...trips.value]
      if (!user.value) localStorage.setItem('trips', JSON.stringify(next))
      trips.value = next
    })
  }

  function cancel(id: string) {
    return save(async () => {
      const current = revision
      const next = trips.value.map((t) => (t.id === id ? { ...t, cancelled: true } : t))

      if (user.value) await cloud.cancelTrip(id)
      else localStorage.setItem('trips', JSON.stringify(next))

      if (current === revision) trips.value = next
    })
  }

  return { saved, trips, busy, error, refresh, toggle, book, cancel }
})
