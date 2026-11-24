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

const rooms = [
  { name: 'Стандарт', extra: 0 },
  { name: 'Люкс', extra: 2500 },
]
const room = ref(rooms[0])
const quantity = computed(() => Math.ceil(dates.guests / 2))
const total = computed(
  () => ((hotel.value?.price || 0) + room.value.extra) * count.value * quantity.value,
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
    room: room.value.name,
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

        <fieldset class="rooms">
          <legend>Категория номера <span>за ночь</span></legend>
          <label v-for="item in rooms" :key="item.name">
            <input v-model="room" type="radio" name="room" :value="item" />
            {{ item.name }}<b>{{ money(hotel.price + item.extra) }}</b>
          </label>
        </fieldset>
        <div class="summary">
          <span>Ночей — {{ count }} · Номеров — {{ quantity }}</span>
          <strong aria-live="polite"
            >Итого <b>{{ money(total) }}</b></strong
          >
        </div>
        <span v-if="error" role="alert">{{ error }}</span>
        <button :disabled="!!error">Забронировать</button>
        <small>Демо без оплаты. Бронь сохранится в этом браузере.</small>
      </form>
    </div>
  </template>
  <h2 v-else>Отель не найден</h2>
</template>
