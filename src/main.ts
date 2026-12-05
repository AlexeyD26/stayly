import { connect } from './auth'
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'
import { VueQueryPlugin } from '@tanstack/vue-query'
import '@fontsource-variable/manrope'
import './style.scss'
import App from './App.vue'
import HotelList from './HotelList.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/profile', component: () => import('./ProfilePage.vue') },
    { path: '/', component: HotelList },
    { path: '/favorites', component: HotelList },
    { path: '/hotel/:id', component: () => import('./HotelPage.vue') },
    { path: '/trips', component: () => import('./MyTrips.vue') },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior(to, from, saved) {
    if (saved) return saved
    if (to.path === from.path) return false

    return { top: 0 }
  },
})

await connect()

createApp(App).use(createPinia()).use(router).use(VueQueryPlugin).mount('#app')
