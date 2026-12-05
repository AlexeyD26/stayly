<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { MapPin, Search } from '@lucide/vue'

import { cities, readStay } from './search'
import { nights } from './catalog'
import StayFields from './StayFields.vue'

const route = useRoute()
const router = useRouter()

const draft = ref(readStay(route.query))
const error = ref(false)

watch(
  () => [route.query.city, route.query.start, route.query.end, route.query.guests] as const,
  (next, previous) => {
    if (next.every((value, index) => value === previous[index])) return

    draft.value = readStay(route.query)
    error.value = false
  },
)

function search() {
  error.value = !nights(draft.value.start, draft.value.end)
  if (error.value) return

  const { city, start, end, guests } = draft.value
  router.push({ path: '/', query: { ...route.query, city: city || undefined, start, end, guests } })
}
</script>

<template>
  <form class="search" @submit.prevent="search">
    <label>
      <MapPin />
      <span>Куда едем?</span>
      <select v-model="draft.city">
        <option value="">Все направления</option>
        <option v-for="city in cities" :key="city">{{ city }}</option>
      </select>
    </label>
    <StayFields
      :value="draft"
      @change-date="
        (key, v) => {
          draft[key] = v
          draft.datesReset = false
        }
      "
      @guests="draft.guests = $event"
    />
    <button>
      <Search />
      Найти
    </button>
  </form>
  <p v-if="draft.datesReset" role="status">
    Даты из ссылки недоступны. Подставили ближайшие даты, проверьте их перед бронированием.
  </p>
  <p v-if="error" role="alert">Выезд должен быть позже заезда.</p>
</template>
