<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { BedDouble, Heart, BriefcaseBusiness, House, UserRound } from '@lucide/vue'

import { useStay } from './store'

const store = useStay()
const route = useRoute()

const stayQuery = computed(() => {
  const { start, end, guests } = route.query
  return { start, end, guests }
})
</script>

<template>
  <header>
    <RouterLink class="logo" to="/">
      <House :size="30" :stroke-width="3" />
      stayly
    </RouterLink>
    <nav>
      <RouterLink :to="{ path: '/', query: stayQuery }">
        <BedDouble />
        Отели
      </RouterLink>
      <RouterLink :to="{ path: '/favorites', query: stayQuery }">
        <Heart />
        Избранное
      </RouterLink>
      <RouterLink to="/trips">
        <BriefcaseBusiness />
        Поездки
      </RouterLink>
      <RouterLink to="/profile">
        <UserRound />
        Профиль
      </RouterLink>
    </nav>
  </header>
  <main>
    <div v-if="store.error" role="alert" class="sync-error">
      {{ store.error }}
      <button class="light" @click="store.refresh()">Обновить данные</button>
    </div>
    <RouterView />
  </main>
  <footer>Stayly · Учебный проект. Все отели вымышлены, бронирования демонстрационные.</footer>
</template>

<style scoped>
.sync-error {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  padding: 14px;
  background: #fff3ee;
  margin-bottom: 16px;
  border-radius: 12px;
}
@media (max-width: 520px) {
  header {
    height: auto;
    flex-wrap: wrap;
    justify-content: center;
    gap: 12px;
    padding: 12px 0 18px;
  }
  nav {
    width: 100%;
    justify-content: space-around;
    gap: 4px;
  }
}
</style>
