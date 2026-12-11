<script setup lang="ts">
import { computed, ref, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'

import { user } from './auth'
import { readStay } from './search'
import { money, nights, overlaps, day, type Hotel } from './catalog'
import { useStay } from './store'
import StayFields from './StayFields.vue'

const props = defineProps<{ hotel: Hotel }>()

const store = useStay()
const router = useRouter()

const dates = reactive(readStay(useRoute().query))
const count = computed(() => nights(dates.start, dates.end))

const rooms = [
  { name: 'Стандарт', extra: 0 },
  { name: 'Люкс', extra: 2500 },
]
const room = ref(rooms[0])

const quantity = computed(() => Math.ceil(dates.guests / 2))
const total = computed(() => (props.hotel.price + room.value.extra) * count.value * quantity.value)

const error = computed(() => {
  if (!count.value || dates.start < day()) return 'Проверьте даты заезда и выезда.'

  const alreadyBooked = store.trips.some(
    (t) =>
      !t.cancelled &&
      t.hotel === props.hotel.id &&
      overlaps(t.start, t.end, dates.start, dates.end),
  )

  if (alreadyBooked) return 'У вас уже есть бронь на эти даты в этом отеле.'
  return ''
})

async function book() {
  if (error.value) return

  const saved = await store.book({
    id: crypto.randomUUID(),
    hotel: props.hotel.id,
    start: dates.start,
    end: dates.end,
    guests: dates.guests,
    room: room.value.name,
    total: total.value,
    cancelled: false,
  })

  if (saved) router.push('/trips')
}
</script>

<template>
  <form class="panel" @submit.prevent="book">
    <h3>Ваша поездка</h3>
    <p v-if="dates.datesReset" role="status">
      Даты из ссылки недоступны. Подставили ближайшие даты, проверьте их перед бронированием.
    </p>
    <StayFields
      :value="dates"
      @change-date="
        (key, v) => {
          dates[key] = v
          dates.datesReset = false
        }
      "
      @guests="dates.guests = $event"
    />

    <p v-if="quantity > 1" class="capacity">
      В одном номере до двух гостей. В стоимость входят два номера.
    </p>

    <fieldset class="rooms">
      <legend>
        Категория номера
        <span>за ночь</span>
      </legend>
      <label v-for="item in rooms" :key="item.name">
        <input v-model="room" type="radio" name="room" :value="item" />
        {{ item.name }}
        <b>{{ money(hotel.price + item.extra) }}</b>
      </label>
    </fieldset>
    <div class="summary">
      <span>Ночей — {{ count }} · Номеров — {{ quantity }}</span>
      <strong aria-live="polite">
        Итого
        <b>{{ money(total) }}</b>
      </strong>
    </div>
    <span v-if="error" role="alert">{{ error }}</span>
    <button :disabled="!!error || store.busy || !!store.error">Забронировать</button>
    <small>Демо без оплаты. Бронь сохранится {{ user ? 'в аккаунте' : 'в этом браузере' }}.</small>
  </form>
</template>
