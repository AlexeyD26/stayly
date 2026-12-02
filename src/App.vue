<script setup lang="ts">
import { BedDouble, Heart, BriefcaseBusiness, House, UserRound } from '@lucide/vue'
</script>

<template>
  <header>
    <RouterLink class="logo" to="/">
      <House :size="30" :stroke-width="3" />
      stayly
    </RouterLink>
    <nav>
      <RouterLink to="/">
        <BedDouble />
        Отели
      </RouterLink>
      <RouterLink to="/favorites">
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
  <main><RouterView /></main>
  <footer>Stayly · Учебный проект. Все отели вымышлены, бронирования демонстрационные.</footer>
</template>

<style scoped>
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
