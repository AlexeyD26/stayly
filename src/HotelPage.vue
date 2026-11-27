<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { hotels, money, nights, overlaps, day } from './catalog'
import { useStay } from './store'
import HotelGallery from './HotelGallery.vue'
import { Heart, Star, MapPin, Check, ArrowLeft } from '@lucide/vue'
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
  <div class="hotel-actions">
    <RouterLink to="/"><ArrowLeft />Все отели</RouterLink>
    <button
      v-if="hotel"
      class="light"
      :aria-pressed="store.saved.includes(hotel.id)"
      @click="store.toggle(hotel.id)"
    >
      <Heart :fill="store.saved.includes(hotel.id) ? 'currentColor' : 'none'" />{{
        store.saved.includes(hotel.id) ? 'В избранном' : 'В избранное'
      }}
    </button>
  </div>
  <template v-if="hotel">
    <h1 class="hotel-name">{{ hotel.name }}</h1>
    <div class="location">
      <Star fill="currentColor" /><b>{{ hotel.rating.toFixed(1).replace('.', ',') }}</b
      ><MapPin />{{ hotel.city }}, {{ hotel.area }}
    </div>
    <HotelGallery :hotel="hotel" />
    <div class="details">
      <section>
        <h3>Об отеле</h3>
        <p>{{ hotel.feature }}</p>
        <ul>
          <li
            v-for="item in [
              'Бесплатный Wi-Fi',
              'Завтрак включён',
              ...hotel.amenities,
              'Бесплатная отмена',
              'Стойка регистрации 24/7',
            ]"
            :key="item"
          >
            <Check />{{ item }}
          </li>
        </ul>
        <h3>Отзывы гостей</h3>
        <div v-for="review in hotel.reviews" :key="review.name" class="review">
          <b>{{ review.name[0] }}</b>
          <div>
            <strong>{{ review.name }}</strong>
            <p>{{ review.text }}</p>
          </div>
        </div>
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

<style scoped lang="scss">
.hotel-actions,
.hotel-actions a,
.location,
li,
.review {
  display: flex;
  align-items: center;
  gap: 8px;
}
.hotel-actions {
  justify-content: space-between;
  font-size: 14px;
  font-weight: 700;
  a:hover {
    color: #00765b;
  }
  button[aria-pressed='true'] svg {
    color: #db3a51;
  }
}
.hotel-name {
  font-size: clamp(28px, 4vw, 40px);
  margin: 18px 0 12px;
  letter-spacing: -0.035em;
}
.location {
  margin-bottom: 22px;
  color: #58665f;
  font-size: 14px;
  b {
    color: #14251f;
  }
  svg {
    width: 17px;
    margin-left: 6px;
  }
  svg:first-child {
    margin: 0;
    color: #ffaf24;
  }
}
.details {
  margin-top: 30px;
  line-height: 1.55;
  h3 {
    margin: 0;
    font-size: 22px;
  }
}
ul {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
  list-style: none;
  padding: 6px 0 26px;
  border-bottom: 1px solid #e8ecea;
  margin-bottom: 25px;
  svg {
    color: #00765b;
  }
}
.review {
  align-items: flex-start;
  gap: 14px;
  margin-top: 22px;
  b {
    display: grid;
    place-items: center;
    flex: none;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: #e2f5ee;
    color: #00765b;
  }
  p {
    margin: 4px 0;
    color: #53625b;
  }
}
@media (max-width: 760px) {
  .details {
    gap: 26px;
  }
  .panel {
    grid-row: 1;
  }
  .hotel-actions button {
    padding: 10px;
  }
  .location {
    font-size: 12px;
    gap: 5px;
  }
}
@media (max-width: 500px) {
  ul {
    grid-template-columns: 1fr;
  }
}
</style>
