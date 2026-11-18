<script setup lang="ts">
import { CalendarDays, Users } from '@lucide/vue'
import { day } from './catalog'
defineProps<{ value: { start: string; end: string; guests: number } }>()
const emit = defineEmits<{
  changeDate: [key: 'start' | 'end', value: string]
  guests: [count: number]
}>()
</script>
<template>
  <label v-for="key in ['start', 'end'] as const" :key="key"
    ><CalendarDays /><span>{{ key === 'start' ? 'Заезд' : 'Выезд' }}</span>
    <input
      required
      type="date"
      lang="ru"
      :min="key === 'start' ? day() : value.start"
      :value="value[key]"
      @change="emit('changeDate', key, ($event.target as HTMLInputElement).value)"
  /></label>
  <label
    ><Users /><span>Гости</span
    ><select
      :value="value.guests"
      @change="emit('guests', Number(($event.target as HTMLSelectElement).value))"
    >
      <option v-for="n in 4" :key="n" :value="n">{{ n }} {{ n === 1 ? 'гость' : 'гостя' }}</option>
    </select></label
  >
</template>
