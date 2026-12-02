<script setup lang="ts">
import { computed, ref, reactive } from 'vue'
import { useRoute } from 'vue-router'
import { useQuery } from '@tanstack/vue-query'
import {
  MapPin,
  Search,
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
import StayFields from './StayFields.vue'
import HotelMap from './HotelMap.vue'

const store = useStay()
const route = useRoute()

const favorites = computed(() => route.path === '/favorites')
const draft = reactive({ ...store.search })

const sort = ref('')
const limit = ref(0)

const map = ref(false)

const error = ref(false)

const cities = [...new Set(hotels.map((h) => h.city))]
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
        : !store.search.city || h.city === store.search.city) &&
      (!limit.value || h.price <= limit.value),
  )
  if (sort.value === 'price') list.sort((a, b) => a.price - b.price)
  if (sort.value === 'rating') list.sort((a, b) => b.rating - a.rating)
  return list
})

function search() {
  error.value = !nights(draft.start, draft.end)
  if (!error.value) Object.assign(store.search, draft)
}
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
        @change-date="(key, v) => (draft[key] = v)"
        @guests="draft.guests = $event"
      />
      <button>
        <Search />
        Найти
      </button>
    </form>
    <p v-if="error" role="alert">Выезд должен быть позже заезда.</p>
  </template>

  <div class="toolbar">
    <h2>{{ favorites ? 'Избранное' : store.search.city || 'Популярные отели' }}</h2>
    <div class="filter" :class="{ active: limit }">
      <SlidersHorizontal />
      <select v-model="limit" aria-label="Цена за ночь">
        <option :value="0">Любая цена</option>
        <option v-for="n in [5000, 7000, 10000]" :key="n" :value="n">до {{ money(n) }}</option>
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
    <button class="light" @click="map = !map">
      <List v-if="map" />
      <MapIcon v-else />
      {{ map ? 'Списком' : 'На карте' }}
    </button>
  </div>
  <p v-if="!results.length">
    {{ limit ? 'Попробуйте увеличить бюджет.' : 'Нажмите на сердечко, чтобы сохранить отель.' }}
  </p>
  <HotelMap v-else-if="map" :hotels="results" />
  <div v-else class="grid">
    <article v-for="hotel in results" :key="hotel.id">
      <RouterLink :to="'/hotel/' + hotel.id">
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
          {{
            money(
              hotel.price *
                nights(store.search.start, store.search.end) *
                Math.ceil(store.search.guests / 2),
            )
          }}
        </p>
      </RouterLink>
      <button
        class="heart"
        :aria-pressed="store.saved.includes(hotel.id)"
        :aria-label="'Избранное — ' + hotel.name"
        @click="store.toggle(hotel.id)"
      >
        <Heart :fill="store.saved.includes(hotel.id) ? 'currentColor' : 'none'" />
      </button>
    </article>
  </div>
</template>
