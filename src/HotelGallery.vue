<script setup lang="ts">
import { computed, ref } from 'vue'
import { ChevronLeft, ChevronRight, Images, X } from '@lucide/vue'

import type { Hotel } from './catalog'

const props = defineProps<{ hotel: Hotel }>()

const photos = computed(() => [
  { src: props.hotel.photo + '.jpg', alt: props.hotel.name },
  ...props.hotel.gallery,
])

const current = ref(0)
const dialog = ref<HTMLDialogElement>()

function openPhoto(index: number) {
  current.value = index
  dialog.value?.showModal()
}

function move(step: number) {
  const size = photos.value.length
  current.value = (current.value + step + size) % size
}
</script>

<template>
  <div class="gallery">
    <button
      v-for="(photo, index) in photos"
      :key="photo.src"
      :aria-label="'Увеличить фото — ' + photo.alt"
      @click="openPhoto(index)"
    >
      <img :src="'/' + photo.src" :alt="photo.alt" />
      <span v-if="index === photos.length - 1">
        <Images />
        Все фото
      </span>
    </button>
  </div>
  <dialog
    ref="dialog"
    :aria-label="'Фотографии — ' + hotel.name"
    @keydown.left.prevent="move(-1)"
    @keydown.right.prevent="move(1)"
    @click.self="dialog?.close()"
  >
    <img :src="'/' + photos[current].src" :alt="photos[current].alt" />
    <button class="close" aria-label="Закрыть" @click="dialog?.close()"><X /></button>
    <div class="controls">
      <button aria-label="Предыдущее фото" @click="move(-1)"><ChevronLeft /></button>
      <span aria-live="polite">
        {{ current + 1 }} / {{ photos.length }} · {{ photos[current].alt }}
      </span>
      <button aria-label="Следующее фото" @click="move(1)"><ChevronRight /></button>
    </div>
  </dialog>
</template>

<style scoped lang="scss">
.gallery {
  display: grid;
  grid-template-columns: 2fr 1fr;
  grid-template-rows: repeat(2, minmax(0, 1fr));
  height: clamp(240px, 30vw, 420px);
  gap: 7px;
  overflow: hidden;
  border-radius: 20px;
  button {
    background: #edf3f1;
    padding: 0;
    position: relative;
    overflow: hidden;
    border-radius: 0;
  }
  button:first-child {
    grid-row: span 2;
  }
  button:focus-visible {
    outline: 3px solid white;
    outline-offset: -5px;
  }
  img {
    border-radius: 0;
    height: 100%;
    transition: transform 0.3s;
  }
  button:hover img {
    transform: scale(1.035);
  }
  span {
    position: absolute;
    bottom: 12px;
    right: 12px;
    padding: 8px 11px;
    background: white;
    color: #14251f;
    display: flex;
    align-items: center;
    gap: 6px;
    border-radius: 10px;
    font-size: 13px;
  }
}

dialog {
  background: transparent;
  color: white;
  border: 0;
  padding: 0;
  width: 100%;
  max-width: none;
  max-height: none;
  height: 100dvh;
  &[open] {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 16px;
  }
  &::backdrop {
    background: #071410f5;
  }
  img {
    width: auto;
    max-width: 95%;
    height: auto;
    max-height: calc(100dvh - 150px);
    object-fit: contain;
    aspect-ratio: auto;
  }
  button {
    background: #ffffff24;
    border-radius: 50%;
    width: 44px;
    height: 44px;
  }
  .close {
    position: absolute;
    right: 15px;
    top: 15px;
  }
  .controls {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: min(94%, 500px);
    text-align: center;
    gap: 12px;
    font-size: 14px;
    button {
      flex: none;
    }
  }
}

@media (max-width: 600px) {
  .gallery {
    height: 210px;
    gap: 4px;
    span {
      right: 5px;
      bottom: 5px;
      font-size: 11px;
      padding: 6px;
      svg {
        display: none;
      }
    }
  }
}
</style>
