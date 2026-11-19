<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { hotels, money, nights, overlaps, day } from './catalog'
import { useStay } from './store'
import StayFields from './StayFields.vue'
const route = useRoute(),
  router = useRouter(),
  store = useStay()
const hotel = computed(() => hotels.find((h) => h.id === Number(route.params.id)))
const dates = store.search
const count = computed(() => nights(dates.start, dates.end))
const premium = ref(false)
const room = computed(() => (premium.value ? 'Люкс' : 'Стандарт'))
const total = computed(
  () =>
    ((hotel.value?.price || 0) + (premium.value ? 2500 : 0)) *
    count.value *
    Math.ceil(dates.guests / 2),
)
const error = computed(() => {
  if (!count.value || dates.start < day()) return 'Проверьте даты заезда и выезда.'
  if (
    store.trips.some(
      (t) =>
        !t.cancelled &&
        t.hotel === hotel.value?.id &&
        overlaps(t.start, t.end, dates.start, dates.end),
    )
  )
    return 'У вас уже есть бронь на эти даты в этом отеле.'
  return ''
})
function book() {
  if (!hotel.value || error.value) return
  store.trips.unshift({
    id: crypto.randomUUID(),
    hotel: hotel.value.id,
    ...dates,
    room: room.value,
    total: total.value,
    cancelled: false,
  })
  router.push('/trips')
}
</script>
<template>
  <RouterLink to="/">← Все отели</RouterLink>
  <template v-if="hotel">
    <h2>{{ hotel.name }} · {{ hotel.city }}</h2>
    <div class="details">
      <section>
        <img :src="'/' + hotel.photo + '.jpg'" :alt="hotel.name" />
        <p>{{ hotel.feature }}</p>
        <p>Wi-Fi · Завтрак включён · Бесплатная отмена</p>
        <h3>Отзывы гостей</h3>
        <p>«Очень удобная кровать, в номере тихо. Вернёмся ещё!» — Анна</p>
      </section>
      <form class="panel" @submit.prevent="book">
        <h3>Ваша поездка</h3>
        <StayFields
          :value="dates"
          @change-date="(key, v) => (dates[key] = v)"
          @guests="dates.guests = $event"
        />
        <select v-model="premium" aria-label="Категория номера">
          <option :value="false">Стандарт · {{ money(hotel.price) }}</option>
          <option :value="true">Люкс · {{ money(hotel.price + 2500) }}</option>
        </select>
        <span>Ночей — {{ count }} · Номеров — {{ Math.ceil(dates.guests / 2) }}</span>
        <strong>Итого {{ money(total) }}</strong>
        <span v-if="error" role="alert">{{ error }}</span>
        <button :disabled="!!error">Забронировать</button>
        <small>Демо без оплаты. Бронь сохранится в этом браузере.</small>
      </form>
    </div>
  </template>
  <h2 v-else>Отель не найден</h2>
</template>
