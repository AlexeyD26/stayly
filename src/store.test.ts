import { beforeEach, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { nextTick } from 'vue'

import { user } from './auth'
import { useStay } from './store'
import * as cloud from './cloud'

vi.mock('./cloud', () => ({
  loadProfile: vi.fn(),
  setFavorite: vi.fn(),
}))

beforeEach(() => {
  user.value = null
  setActivePinia(createPinia())
  vi.stubGlobal('localStorage', { getItem: vi.fn(), setItem: vi.fn() })
})

it('возвращает гостевое избранное после выхода', async () => {
  const store = useStay()
  vi.mocked(localStorage.getItem).mockImplementation((key) => (key === 'saved' ? '[2]' : null))
  vi.mocked(cloud.loadProfile).mockResolvedValue({ saved: [5], trips: [] })

  user.value = { id: 'a' } as NonNullable<typeof user.value>
  await nextTick()
  expect(store.saved).toEqual([5])

  await store.toggle(3)
  expect(cloud.setFavorite).toHaveBeenCalledWith(3, true)
  expect(localStorage.setItem).not.toHaveBeenCalled()

  user.value = null
  expect(store.saved).toEqual([2])
})

it('игнорирует ответ базы, который пришёл после выхода', async () => {
  const store = useStay()
  vi.mocked(cloud.loadProfile).mockResolvedValue({ saved: [8], trips: [] })

  user.value = { id: 'a' } as NonNullable<typeof user.value>
  user.value = null
  await nextTick()

  expect(store.saved).toEqual([])
  expect(store.busy).toBe(false)
})

it('не меняет избранное, если сервер отклонил запрос', async () => {
  const store = useStay()
  vi.mocked(cloud.loadProfile).mockResolvedValue({ saved: [5], trips: [] })
  vi.mocked(cloud.setFavorite).mockRejectedValueOnce(new Error('offline'))

  user.value = { id: 'a' } as NonNullable<typeof user.value>
  await nextTick()

  expect(await store.toggle(5)).toBe(false)
  expect(store.saved).toEqual([5])
  expect(store.error).toBeTruthy()
})
