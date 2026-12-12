<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  RotateCcw,
  Star,
  Map as MapIcon,
  List,
  ChevronDown,
  ArrowUpDown,
  SlidersHorizontal,
} from '@lucide/vue'

import { money } from './catalog'
import { readFilters, budgets } from './search'

defineProps<{ title: string; count: number }>()

const route = useRoute()
const router = useRouter()
const filters = computed(() => readFilters(route.query))

function update(values: { limit?: number; sort?: string; view?: string; rating?: string }) {
  router.replace({ query: { ...route.query, ...values } })
}

const limit = computed({
  get: () => filters.value.limit,
  set: (value: number) => update({ limit: value || undefined }),
})

const sort = computed({
  get: () => filters.value.sort,
  set: (value: string) => update({ sort: value || undefined }),
})
</script>

<template>
  <div class="toolbar">
    <h2>{{ title }}</h2>
    <div class="filter" :class="{ active: limit }">
      <SlidersHorizontal />
      <select v-model="limit" aria-label="Цена за ночь">
        <option :value="0">Любая цена</option>
        <option v-for="n in budgets" :key="n" :value="n">до {{ money(n) }}</option>
      </select>
      <ChevronDown />
    </div>
    <div class="filter" :class="{ active: sort }">
      <ArrowUpDown />
      <select v-model="sort" aria-label="Сортировка">
        <option value="">Рекомендуем</option>
        <option value="price">Сначала дешевле</option>
        <option value="rating">По рейтингу</option>
      </select>
      <ChevronDown />
    </div>
    <button
      class="light rating"
      :aria-pressed="filters.top"
      aria-label="Рейтинг от 9,5"
      @click="update({ rating: filters.top ? undefined : '9.5' })"
    >
      <Star :fill="filters.top ? 'currentColor' : 'none'" />
      9,5+
    </button>
    <button class="light" @click="update({ view: filters.map ? undefined : 'map' })">
      <List v-if="filters.map" />
      <MapIcon v-else />
      {{ filters.map ? 'Списком' : 'На карте' }}
    </button>
  </div>
  <div v-if="limit || sort || filters.top" class="result-info">
    <span role="status">Найдено отелей — {{ count }}</span>
    <button @click="update({ limit: undefined, sort: undefined, rating: undefined })">
      <RotateCcw />
      Сбросить фильтры
    </button>
  </div>
</template>

<style scoped lang="scss">
.filter {
  position: relative;
  svg {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    pointer-events: none;
    width: 17px;
  }
  svg:first-child {
    left: 14px;
  }
  svg:last-child {
    right: 12px;
  }
  select {
    appearance: none;
    display: block;
    padding: 0 35px 0 40px;
    background: transparent;
    font-size: 14px;
    font-weight: 700;
    border-radius: 13px;
    border: 1px solid #dfe4e2;
  }
}

.filter select,
.toolbar button {
  height: 46px;
  transition:
    background 0.15s,
    border-color 0.15s;
}

.filter.active,
.filter:hover,
.toolbar button:hover {
  color: #00765b;
  filter: none;
}

.filter.active select,
.filter:hover select,
.toolbar button:hover {
  background: #effaf6;
  border-color: #94c9b9;
}

@media (max-width: 720px) {
  .toolbar {
    display: grid;
    grid-template-columns: 1fr 1.18fr;
  }
  .toolbar h2 {
    grid-column: span 2;
    margin-bottom: 8px;
  }
  .filter select {
    width: 100%;
    font-size: 13px;
    padding: 0 26px 0 10px;
  }
  .filter svg:first-child {
    display: none;
  }
  .filter svg:last-child {
    right: 7px;
  }
  .toolbar button {
    padding: 0 6px;
  }
}
.rating[aria-pressed='true'] {
  background: #e8f7f1;
  border-color: #94c9b9;
  color: #00765b;
}
.rating svg {
  width: 16px;
}

.result-info {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  flex-wrap: wrap;
  font-size: 14px;
  color: #58665f;
  margin: -10px 0 16px;
}
.result-info button {
  background: transparent;
  color: #00765b;
  padding: 8px 0;
}
.result-info svg {
  width: 16px;
}
</style>
