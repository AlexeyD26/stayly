<script setup lang="ts">
import { computed, ref } from 'vue'
import { BriefcaseBusiness } from '@lucide/vue'

import { useStay, type Trip } from './store'
import { hotels, day } from './catalog'
import TripCard from './TripCard.vue'
import { date, tripStatus } from './trips'

const store = useStay()

const filters = ['Все', 'Активные', 'Завершённые', 'Отменённые']
const filter = ref('Все')

const modal = ref<HTMLDialogElement>()
const pending = ref<Trip>()

const rows = computed(() =>
  store.trips
    .map(
      (trip) =>
        ({
          trip,
          hotel: hotels.find((h) => h.id === trip.hotel),
          status: tripStatus(trip, day()),
        }) as const,
    )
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
  if (trip && tripStatus(trip, day()) === 'Предстоит') store.cancel(trip.id)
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

  <p v-if="store.busy && !rows.length" role="status">Загружаем поездки…</p>
  <section v-else-if="!rows.length && !store.error" class="panel empty">
    <BriefcaseBusiness />
    <h3>{{ store.trips.length ? 'В этом разделе пока пусто' : 'Куда отправимся?' }}</h3>
    <p>Здесь появятся ваши бронирования.</p>
    <RouterLink to="/">Выбрать отель →</RouterLink>
  </section>

  <TripCard v-for="row in rows" :key="row.trip.id" v-bind="row" @cancel="ask(row.trip)" />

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
  .tabs button {
    padding: 10px;
    font-size: 13px;
  }
}
</style>
