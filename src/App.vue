<script setup lang="ts">
import { BedDouble, Heart, BriefcaseBusiness, House } from '@lucide/vue'
</script>
<template>
  <header>
    <RouterLink class="logo" to="/"><House :size="30" :stroke-width="3" />stayly</RouterLink>
    <nav>
      <RouterLink to="/"><BedDouble />Отели</RouterLink
      ><RouterLink to="/favorites"><Heart />Избранное</RouterLink
      ><RouterLink to="/trips"><BriefcaseBusiness />Поездки</RouterLink>
    </nav>
  </header>
  <main><RouterView /></main>
  <footer>Stayly · Учебный проект. Все отели вымышлены, бронирования демонстрационные.</footer>
</template>
