<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'
import { Heart, Star } from '@lucide/vue'

import { money, type Hotel } from './catalog'
import { useStay } from './store'

defineProps<{ hotel: Hotel; to: RouteLocationRaw; total: number }>()

const store = useStay()
</script>

<template>
  <article>
    <RouterLink :to="to">
      <img loading="lazy" :src="'/' + hotel.photo + '.jpg'" :alt="hotel.name" />
      <h3>
        {{ hotel.name }}
        <small>
          <Star fill="currentColor" />
          {{ hotel.rating.toFixed(1).replace('.', ',') }}
        </small>
      </h3>
      <p>{{ hotel.city }} · {{ hotel.area }}</p>
      <strong>от {{ money(hotel.price) }}</strong>
      за ночь
      <p>
        За всю поездку от
        {{ money(total) }}
      </p>
    </RouterLink>
    <button
      class="heart"
      :aria-pressed="store.saved.includes(hotel.id)"
      :aria-label="'Избранное — ' + hotel.name"
      :disabled="store.busy || !!store.error"
      @click="store.toggle(hotel.id)"
    >
      <Heart :fill="store.saved.includes(hotel.id) ? 'currentColor' : 'none'" />
    </button>
  </article>
</template>

<style scoped lang="scss">
article {
  position: relative;
  font-size: 14px;
  strong {
    font-size: 18px;
  }
  p {
    color: #69736f;
    margin: 5px 0 13px;
  }
  small {
    font-size: 14px;
    gap: 4px;
  }
  small svg {
    color: #ffaf24;
    width: 16px;
  }
}

.heart {
  position: absolute;
  right: 13px;
  top: 13px;
  background: white;
  color: #20352c;
  border-radius: 50%;
  padding: 9px;
}

.heart[aria-pressed='true'] {
  color: #db3a51;
}
article a {
  display: block;
}
article a:hover h3 {
  color: #00765b;
}
</style>
