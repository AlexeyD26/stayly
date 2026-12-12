<script setup lang="ts">
import { computed, defineAsyncComponent } from 'vue'
import { useRoute } from 'vue-router'
import { Search, Heart } from '@lucide/vue'

import HotelFilters from './HotelFilters.vue'
import { hotels, nights } from './catalog'
import { useStay } from './store'
import HotelCard from './HotelCard.vue'
import HotelSearch from './HotelSearch.vue'
import { readStay, readFilters, hotelLink } from './search'

const HotelMap = defineAsyncComponent(() => import('./HotelMap.vue'))

const store = useStay()
const route = useRoute()

const favorites = computed(() => route.path === '/favorites')
const stay = computed(() => readStay(route.query))
const filters = computed(() => readFilters(route.query))
const costMultiplier = computed(
  () => nights(stay.value.start, stay.value.end) * Math.ceil(stay.value.guests / 2),
)

const results = computed(() => {
  const list = hotels.filter((hotel) => {
    if (favorites.value && !store.saved.includes(hotel.id)) return false
    if (!favorites.value && stay.value.city && hotel.city !== stay.value.city) return false
    if (filters.value.top && hotel.rating < 9.5) return false

    return !filters.value.limit || hotel.price <= filters.value.limit
  })

  if (filters.value.sort === 'price') list.sort((a, b) => a.price - b.price)
  if (filters.value.sort === 'rating') list.sort((a, b) => b.rating - a.rating)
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

  <HotelFilters
    :title="favorites ? 'Избранное' : stay.city || 'Популярные отели'"
    :count="results.length"
  />

  <p v-if="favorites && store.busy && !store.saved.length" role="status">Загружаем избранное…</p>

  <section v-else-if="!results.length" class="empty">
    <template v-if="favorites && !store.saved.length">
      <Heart />
      <h3>Здесь будут ваши любимые отели</h3>
      <p>Нажмите на сердечко в карточке отеля, чтобы сохранить его.</p>
      <RouterLink to="/">Выбрать отель →</RouterLink>
    </template>
    <template v-else>
      <Search />
      <h3>Подходящих отелей нет</h3>
      <p>Сбросьте фильтры или выберите другое направление.</p>
    </template>
  </section>

  <HotelMap v-else-if="filters.map" :hotels="results" />
  <div v-else class="grid">
    <HotelCard
      v-for="hotel in results"
      :key="hotel.id"
      :hotel="hotel"
      :to="hotelLink(hotel.id, route.query, favorites)"
      :total="hotel.price * costMultiplier"
    />
  </div>
</template>

<style scoped>
.empty {
  display: grid;
  justify-items: center;
  gap: 12px;
  padding: 48px 16px;
  text-align: center;
  background: #f6faf8;
  border-radius: 20px;
}
.empty svg {
  width: 32px;
  height: 32px;
  color: #00765b;
}
.empty a {
  font-weight: 750;
  color: #00765b;
}
.empty h3 {
  margin: 0;
}
</style>
