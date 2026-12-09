<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { Heart, Star, MapPin, Check, ArrowLeft } from '@lucide/vue'

import { hotels } from './catalog'
import { useStay } from './store'
import HotelGallery from './HotelGallery.vue'
import BookingForm from './BookingForm.vue'

const route = useRoute()
const store = useStay()
const hotel = computed(() => hotels.find((h) => h.id === Number(route.params.id)))

const backLink = computed(() => ({
  path: route.query.from === 'favorites' ? '/favorites' : '/',
  query: { ...route.query, from: undefined },
}))
</script>

<template>
  <div class="hotel-actions">
    <RouterLink :to="backLink">
      <ArrowLeft />
      {{ backLink.path === '/favorites' ? 'Избранное' : 'Все отели' }}
    </RouterLink>
    <button
      v-if="hotel"
      class="light"
      :aria-pressed="store.saved.includes(hotel.id)"
      :disabled="store.busy || !!store.error"
      @click="store.toggle(hotel.id)"
    >
      <Heart :fill="store.saved.includes(hotel.id) ? 'currentColor' : 'none'" />
      {{ store.saved.includes(hotel.id) ? 'В избранном' : 'В избранное' }}
    </button>
  </div>
  <template v-if="hotel">
    <h1 class="hotel-name">{{ hotel.name }}</h1>
    <div class="location">
      <Star fill="currentColor" />
      <b>{{ hotel.rating.toFixed(1).replace('.', ',') }}</b>
      <MapPin />
      {{ hotel.city }}, {{ hotel.area }}
    </div>

    <HotelGallery :hotel="hotel" />
    <div class="details">
      <section>
        <h3>Об отеле</h3>
        <p>{{ hotel.feature }}</p>
        <ul>
          <li
            v-for="item in [
              'Бесплатный Wi-Fi',
              'Завтрак включён',
              ...hotel.amenities,
              'Бесплатная отмена',
              'Стойка регистрации 24/7',
            ]"
            :key="item"
          >
            <Check />
            {{ item }}
          </li>
        </ul>

        <h3>Отзывы гостей</h3>
        <div v-for="review in hotel.reviews" :key="review.name" class="review">
          <b>{{ review.name[0] }}</b>
          <div>
            <strong>{{ review.name }}</strong>
            <p>{{ review.text }}</p>
          </div>
        </div>
      </section>

      <BookingForm :hotel="hotel" />
    </div>
  </template>
  <h2 v-else>Отель не найден</h2>
</template>

<style scoped lang="scss">
.hotel-actions,
.hotel-actions a,
.location,
li,
.review {
  display: flex;
  align-items: center;
  gap: 8px;
}

.hotel-actions {
  justify-content: space-between;
  font-size: 14px;
  font-weight: 700;
  a:hover {
    color: #00765b;
  }
  button[aria-pressed='true'] svg {
    color: #db3a51;
  }
}

.hotel-name {
  font-size: clamp(28px, 4vw, 40px);
  margin: 18px 0 12px;
  letter-spacing: -0.035em;
}

.location {
  margin-bottom: 22px;
  color: #58665f;
  font-size: 14px;
  b {
    color: #14251f;
  }
  svg {
    width: 17px;
    margin-left: 6px;
  }
  svg:first-child {
    margin: 0;
    color: #ffaf24;
  }
}

.details {
  margin-top: 30px;
  line-height: 1.55;
  h3 {
    margin: 0;
    font-size: 22px;
  }
}

ul {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
  list-style: none;
  padding: 6px 0 26px;
  border-bottom: 1px solid #e8ecea;
  margin-bottom: 25px;
  svg {
    color: #00765b;
  }
}

.review {
  align-items: flex-start;
  gap: 14px;
  margin-top: 22px;
  b {
    display: grid;
    place-items: center;
    flex: none;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: #e2f5ee;
    color: #00765b;
  }
  p {
    margin: 4px 0;
    color: #53625b;
  }
}

@media (max-width: 760px) {
  .details {
    gap: 26px;
  }
  .panel {
    grid-row: 1;
  }
  .hotel-actions button {
    padding: 10px;
  }
  .location {
    font-size: 12px;
    gap: 5px;
  }
}

@media (max-width: 500px) {
  ul {
    grid-template-columns: 1fr;
  }
}
</style>
