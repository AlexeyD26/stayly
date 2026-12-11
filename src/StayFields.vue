<script setup lang="ts">
import { CalendarDays, Users, Minus, Plus } from '@lucide/vue'

import { day, nextDay } from './catalog'

const props = defineProps<{ value: { start: string; end: string; guests: number } }>()
const emit = defineEmits<{
  changeDate: [key: 'start' | 'end', value: string]
  guests: [count: number]
}>()

function changeDate(key: 'start' | 'end', event: Event) {
  const value = (event.target as HTMLInputElement).value
  emit('changeDate', key, value)

  if (key === 'start' && value && value >= props.value.end) {
    emit('changeDate', 'end', nextDay(value))
  }
}
</script>

<template>
  <label v-for="key in ['start', 'end'] as const" :key="key">
    <CalendarDays />
    <span>{{ key === 'start' ? 'Заезд' : 'Выезд' }}</span>
    <input
      required
      type="date"
      lang="ru"
      :min="key === 'start' ? day() : nextDay(value.start || day())"
      :value="value[key]"
      @change="changeDate(key, $event)"
    />
  </label>

  <div class="guests" role="group" aria-label="Количество гостей">
    <div class="guest-title">
      <Users />
      Гости
    </div>
    <div class="counter">
      <button
        type="button"
        aria-label="Убрать гостя"
        :disabled="value.guests <= 1"
        @click="emit('guests', value.guests - 1)"
      >
        <Minus />
      </button>
      <output aria-label="Количество гостей">{{ value.guests }}</output>
      <button
        type="button"
        aria-label="Добавить гостя"
        :disabled="value.guests >= 4"
        @click="emit('guests', value.guests + 1)"
      >
        <Plus />
      </button>
    </div>
  </div>
</template>
