import { shallowRef } from 'vue'
import type { User, SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
export let client: SupabaseClient | undefined
export const user = shallowRef<User | null>(null)
export const authError = shallowRef('')

export async function connect() {
  if (!url || !key) return

  try {
    const { createClient } = await import('@supabase/supabase-js')
    client = createClient(url, key)
    const { data, error } = await client.auth.getSession()
    if (error) authError.value = 'Не удалось восстановить сеанс. Войдите ещё раз.'
    user.value = data.session?.user ?? null
    client.auth.onAuthStateChange((_, session) => {
      user.value = session?.user ?? null
    })
  } catch {
    authError.value = 'Сервис входа временно недоступен.'
  }
}
