<script setup lang="ts">
import { CalendarDays, Users, BedDouble } from '@lucide/vue'

import { money, type Hotel } from './catalog'
import type { Trip } from './store'
import { date, type tripStatus } from './trips'

defineProps<{ trip: Trip; hotel?: Hotel; status: ReturnType<typeof tripStatus> }>()
defineEmits<{ cancel: [] }>()
</script>

<template>
  <section class="panel booking">
    <RouterLink v-if="hotel" :to="'/hotel/' + trip.hotel">
      <img :src="'/' + hotel.photo + '.jpg'" :alt="hotel.name" />
    </RouterLink>
    <div>
      <span class="badge" :class="{ active: status === 'Предстоит' || status === 'В поездке' }">
        {{ status }}
      </span>
      <h3>
        <RouterLink :to="'/hotel/' + trip.hotel">{{ hotel?.name }} · {{ hotel?.city }}</RouterLink>
      </h3>
      <p>
        <CalendarDays />
        {{ date(trip.start) }} — {{ date(trip.end) }}
      </p>
      <p>
        <BedDouble />
        {{ trip.room }} × {{ Math.ceil(trip.guests / 2) }}
        <Users />
        Гостей —
        {{ trip.guests }}
      </p>
    </div>
    <div class="actions">
      <strong>{{ money(trip.total) }}</strong>
      <button v-if="status === 'Предстоит'" class="light" @click="$emit('cancel')">
        Отменить бронь
      </button>
      <RouterLink v-else :to="'/hotel/' + trip.hotel">К отелю →</RouterLink>
    </div>
  </section>
</template>

<style scoped lang="scss">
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

.actions a {
  color: #00765b;
  font-weight: 750;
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
  img {
    aspect-ratio: 2.1;
  }
}
</style>
