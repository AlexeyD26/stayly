<script setup lang="ts">
import { computed, ref } from 'vue'
import { CalendarDays, Users, BedDouble, BriefcaseBusiness } from '@lucide/vue'
import { useStay, type Trip } from './store'
import { hotels, money, day } from './catalog'
import { tripStatus } from './trips'
const store = useStay()
const filters = ['Все', 'Активные', 'Завершённые', 'Отменённые']
const filter = ref('Все')
const modal = ref<HTMLDialogElement>()
const pending = ref<Trip>()
const date = (v: string) => v.split('-').reverse().join('.')
const rows = computed(() =>
  store.trips
    .map((trip) => ({
      trip,
      hotel: hotels.find((h) => h.id === trip.hotel),
      status: tripStatus(trip, day()),
    }))
    .filter(({ status }) => {
      switch (filter.value) {
        case 'Активные':
          return status === 'Предстоит' || status === 'В поездке'
        case 'Завершённые':
          return status === 'Завершена'
        case 'Отменённые':
          return status === 'Отменена'
        default:
          return true
      }
    }),
)
function ask(trip: Trip) {
  pending.value = trip
  modal.value?.showModal()
}
function cancel() {
  const trip = store.trips.find((t) => t.id === pending.value?.id)
  if (trip && tripStatus(trip, day()) === 'Предстоит') trip.cancelled = true
  modal.value?.close()
}
</script>
<template>
  <h2>Мои поездки</h2>
  <div v-if="store.trips.length" class="tabs">
    <button
      v-for="name in filters"
      :key="name"
      class="light"
      :aria-pressed="filter === name"
      @click="filter = name"
    >
      {{ name }}
    </button>
  </div>
  <section v-if="!rows.length" class="panel empty">
    <BriefcaseBusiness />
    <h3>{{ store.trips.length ? 'В этом разделе пока пусто' : 'Куда отправимся?' }}</h3>
    <p>Здесь появятся ваши бронирования.</p>
    <RouterLink to="/">Выбрать отель →</RouterLink>
  </section>
  <section v-for="{ trip, hotel, status } in rows" :key="trip.id" class="panel booking">
    <RouterLink v-if="hotel" :to="'/hotel/' + trip.hotel"
      ><img :src="'/' + hotel.photo + '.jpg'" :alt="hotel.name"
    /></RouterLink>
    <div>
      <span class="badge" :class="{ active: status === 'Предстоит' || status === 'В поездке' }">{{
        status
      }}</span>
      <h3>
        <RouterLink :to="'/hotel/' + trip.hotel">{{ hotel?.name }} · {{ hotel?.city }}</RouterLink>
      </h3>
      <p><CalendarDays />{{ date(trip.start) }} — {{ date(trip.end) }}</p>
      <p>
        <BedDouble />{{ trip.room }} × {{ Math.ceil(trip.guests / 2) }} <Users />Гостей —
        {{ trip.guests }}
      </p>
    </div>
    <div class="actions">
      <strong>{{ money(trip.total) }}</strong>
      <button v-if="status === 'Предстоит'" class="light" @click="ask(trip)">Отменить бронь</button>
      <RouterLink v-else :to="'/hotel/' + trip.hotel">К отелю →</RouterLink>
    </div>
  </section>
  <dialog ref="modal" aria-labelledby="question">
    <h3 id="question">Отменить бронирование?</h3>
    <p v-if="pending">
      {{ hotels.find((h) => h.id === pending?.hotel)?.name }} · {{ date(pending.start) }} —
      {{ date(pending.end) }}
    </p>
    <button autofocus @click="modal?.close()">Оставить бронь</button>
    <button class="light" @click="cancel">Да, отменить</button>
  </dialog>
</template>
<style scoped lang="scss">
.tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 22px;
}
.tabs button[aria-pressed='true'] {
  background: #00765b;
  color: white;
  border-color: #00765b;
}
.booking {
  grid-template-columns: minmax(160px, 24%) 1fr auto;
  margin-bottom: 18px;
  align-items: center;
  padding: 18px;
}
.booking h3 {
  margin: 10px 0;
}
p {
  display: flex;
  align-items: center;
  gap: 9px;
  color: #58665f;
  margin-top: 8px;
  font-size: 14px;
  svg {
    width: 17px;
  }
}
.badge {
  font-size: 12px;
  padding: 5px 10px;
  border-radius: 20px;
  background: #f2f4f3;
  font-weight: 750;
}
.active {
  color: #00765b;
  background: #e4f7ef;
}
.actions {
  display: grid;
  justify-items: end;
  gap: 20px;
  strong {
    font-size: 21px;
  }
}
.actions a,
.empty a {
  color: #00765b;
  font-weight: 750;
}
.empty {
  justify-items: center;
  gap: 12px;
  padding: 54px 12px;
  text-align: center;
  svg {
    width: 38px;
    height: 38px;
    color: #00765b;
  }
}
dialog {
  border: none;
  border-radius: 18px;
  padding: 26px;
  color: inherit;
  width: min(92%, 400px);
  &::backdrop {
    background: #112e2666;
  }
  button {
    width: 100%;
    margin-top: 14px;
  }
  h3 {
    margin: 0;
  }
}
@media (max-width: 800px) {
  .booking {
    grid-template-columns: 1fr;
    gap: 16px;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
  }
  .tabs button {
    padding: 10px;
    font-size: 13px;
  }
  img {
    aspect-ratio: 2.1;
  }
}
</style>
