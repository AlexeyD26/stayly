<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuery } from '@tanstack/vue-query'
import {
  RotateCcw,
  Heart,
  Star,
  Map as MapIcon,
  List,
  ChevronDown,
  ArrowUpDown,
  SlidersHorizontal,
} from '@lucide/vue'

import { hotels, money, nights } from './catalog'
import { useStay } from './store'
import HotelSearch from './HotelSearch.vue'
import { readStay, readFilters, budgets, hotelLink } from './search'
import HotelMap from './HotelMap.vue'

const store = useStay()
const route = useRoute()

const favorites = computed(() => route.path === '/favorites')

const router = useRouter()
const stay = computed(() => readStay(route.query))
const filters = computed(() => readFilters(route.query))
const costMultiplier = computed(
  () => nights(stay.value.start, stay.value.end) * Math.ceil(stay.value.guests / 2),
)

function update(values: { limit?: number; sort?: string; view?: string }) {
  router.replace({ query: { ...route.query, ...values } })
}

const limit = computed({
  get: () => filters.value.limit,
  set: (value: number) => update({ limit: value || undefined }),
})

const sort = computed({
  get: () => filters.value.sort,
  set: (value: string) => update({ sort: value || undefined }),
})

const { data } = useQuery({
  queryKey: ['hotels'],
  queryFn: async () => hotels,
  initialData: hotels,
  staleTime: Infinity,
})

const results = computed(() => {
  const list = data.value.filter(
    (h) =>
      (favorites.value
        ? store.saved.includes(h.id)
        : !stay.value.city || h.city === stay.value.city) &&
      (!limit.value || h.price <= limit.value),
  )
  if (sort.value === 'price') list.sort((a, b) => a.price - b.price)
  if (sort.value === 'rating') list.sort((a, b) => b.rating - a.rating)
  return list
})
</script>

<template>
  <template v-if="!favorites">
    <section class="hero">
      <h1>
        Где хочется
        <br />
        остаться
      </h1>
      <p>Выберите отель для следующей поездки</p>
    </section>

    <HotelSearch />
  </template>

  <div class="toolbar">
    <h2>{{ favorites ? 'Избранное' : stay.city || 'Популярные отели' }}</h2>
    <div class="filter" :class="{ active: limit }">
      <SlidersHorizontal />
      <select v-model="limit" aria-label="Цена за ночь">
        <option :value="0">Любая цена</option>
        <option v-for="n in budgets" :key="n" :value="n">до {{ money(n) }}</option>
      </select>
      <ChevronDown />
    </div>
    <div class="filter" :class="{ active: sort }">
      <ArrowUpDown />
      <select v-model="sort" aria-label="Сортировка">
        <option value="">Рекомендуем</option>
        <option value="price">Сначала дешевле</option>
        <option value="rating">По рейтингу</option>
      </select>
      <ChevronDown />
    </div>
    <button class="light" @click="update({ view: filters.map ? undefined : 'map' })">
      <List v-if="filters.map" />
      <MapIcon v-else />
      {{ filters.map ? 'Списком' : 'На карте' }}
    </button>
  </div>
  <div v-if="limit || sort" class="result-info">
    <span role="status">Найдено отелей — {{ results.length }}</span>
    <button @click="update({ limit: undefined, sort: undefined })">
      <RotateCcw />
      Сбросить фильтры
    </button>
  </div>

  <p v-if="!results.length">
    {{ limit ? 'Попробуйте увеличить бюджет.' : 'Нажмите на сердечко, чтобы сохранить отель.' }}
  </p>
  <HotelMap v-else-if="filters.map" :hotels="results" />
  <div v-else class="grid">
    <article v-for="hotel in results" :key="hotel.id">
      <RouterLink :to="hotelLink(hotel.id, route.query, favorites)">
        <img :src="'/' + hotel.photo + '.jpg'" :alt="hotel.name" />
        <h3>
          {{ hotel.name }}
          <small>
            <Star fill="currentColor" />
            {{ hotel.rating.toFixed(1).replace('.', ',') }}
          </small>
        </h3>
        <p>{{ hotel.city }} · {{ hotel.area }}</p>
        <strong>от {{ money(hotel.price) }}</strong>
        за ночь
        <p>
          За поездку от
          {{ money(hotel.price * costMultiplier) }}
        </p>
      </RouterLink>
      <button
        class="heart"
        :aria-pressed="store.saved.includes(hotel.id)"
        :aria-label="'Избранное — ' + hotel.name"
        :disabled="store.busy || !!store.error"
        @click="store.toggle(hotel.id)"
      >
        <Heart :fill="store.saved.includes(hotel.id) ? 'currentColor' : 'none'" />
      </button>
    </article>
  </div>
</template>

<style scoped>
.result-info {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  flex-wrap: wrap;
  font-size: 14px;
  color: #58665f;
  margin: -10px 0 16px;
}
.result-info button {
  background: transparent;
  color: #00765b;
  padding: 8px 0;
}
.result-info svg {
  width: 16px;
}
</style>
