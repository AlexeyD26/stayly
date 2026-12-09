<script setup lang="ts">
import { ref } from 'vue'
import { UserRound, Heart, BriefcaseBusiness, ChevronRight } from '@lucide/vue'

import { client, user, authError } from './auth'
import { useStay } from './store'

const store = useStay()
const email = ref('')
const busy = ref(false)
const sent = ref(false)

async function submit() {
  if (!client || busy.value) return
  busy.value = true
  authError.value = ''
  sent.value = false
  const logout = !!user.value

  try {
    const { error } = logout
      ? await client.auth.signOut({ scope: 'local' })
      : await client.auth.signInWithOtp({
          email: email.value.trim(),
          options: { emailRedirectTo: window.location.origin + '/profile' },
        })
    if (error) throw error
    sent.value = !logout
    email.value = ''
  } catch {
    authError.value = logout
      ? 'Не удалось выйти. Попробуйте ещё раз.'
      : 'Не удалось отправить ссылку. Проверьте адрес и повторите попытку позже.'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <h2>Личный кабинет</h2>

  <div class="account">
    <section class="panel">
      <h3>
        <UserRound />
        {{ user ? 'Мой профиль' : 'Гостевой профиль' }}
      </h3>
      <p v-if="user">{{ user.email }}</p>
      <p v-if="user">Поездки и избранное доступны на других устройствах после входа.</p>
      <p v-else>Гостевые поездки и избранное останутся в этом браузере отдельно от аккаунта.</p>
      <RouterLink to="/trips">
        <BriefcaseBusiness />
        Мои поездки
        <b>{{ store.trips.length }}</b>
        <ChevronRight />
      </RouterLink>
      <RouterLink to="/favorites">
        <Heart />
        Избранное
        <b>{{ store.saved.length }}</b>
        <ChevronRight />
      </RouterLink>
    </section>

    <form v-if="client" class="panel" @submit.prevent="submit">
      <h3>{{ user ? 'Управление сеансом' : 'Вход по почте' }}</h3>
      <template v-if="!user">
        <p>Пришлём ссылку для входа. При первом входе создадим аккаунт.</p>
        <input
          v-model.trim="email"
          type="email"
          autocomplete="email"
          required
          aria-label="Электронная почта"
          placeholder="Электронная почта"
        />
        <p v-if="sent" role="status">Проверьте почту и откройте ссылку в этом браузере.</p>
      </template>
      <p v-if="authError" role="alert">{{ authError }}</p>
      <button :disabled="busy">
        {{ busy ? 'Подождите…' : user ? 'Выйти' : 'Получить ссылку' }}
      </button>
    </form>

    <section v-else class="panel">
      <h3>Деморежим</h3>
      <p>
        {{
          authError ||
          'Вход по почте пока не подключён. Можно сохранять отели и оформлять пробные бронирования без регистрации.'
        }}
      </p>
      <RouterLink to="/">Выбрать отель →</RouterLink>
    </section>
  </div>
</template>

<style scoped>
.account {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr));
  gap: 22px;
}

.panel {
  min-width: 0;
  overflow-wrap: anywhere;
}

h3,
a {
  display: flex;
  align-items: center;
  gap: 12px;
  justify-content: start;
}

a {
  font-weight: 750;
  color: #00765b;
  border-top: 1px solid #e8ecea;
  padding-top: 18px;
}

b {
  margin-left: auto;
}

input {
  cursor: text;
  border: 1px solid #ccd9d5;
  padding: 14px;
  border-radius: 12px;
}

p {
  line-height: 1.6;
}
</style>
