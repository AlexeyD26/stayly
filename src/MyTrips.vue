<script setup lang="ts">
import { useStay } from './store'
import { hotels, money } from './catalog'
const store = useStay()
const date = (v: string) => v.split('-').reverse().join('.')
function cancel(id: string) {
  const trip = store.trips.find((t) => t.id === id)
  if (trip && window.confirm('Отменить бронирование?')) trip.cancelled = true
}
</script>
<template>
  <h2>Мои поездки</h2>
  <p v-if="!store.trips.length">
    Здесь появятся ваши бронирования. <RouterLink to="/">Выбрать отель →</RouterLink>
  </p>
  <div v-for="trip in store.trips" :key="trip.id" class="panel trip">
    <RouterLink :to="'/hotel/' + trip.hotel"
      ><b>{{ hotels.find((h) => h.id === trip.hotel)?.name }}</b></RouterLink
    >
    <span>{{ date(trip.start) }} — {{ date(trip.end) }}</span
    ><span>{{ trip.room }} · Гостей — {{ trip.guests }}</span
    ><strong>{{ money(trip.total) }}</strong>
    <span v-if="trip.cancelled">Бронь отменена</span>
    <button v-else class="light" @click="cancel(trip.id)">Отменить бронь</button>
  </div>
</template>
