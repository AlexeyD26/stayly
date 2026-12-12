import { expect, it } from 'vitest'

import { day } from './catalog'
import { readFilters, readStay } from './search'

it('восстанавливает параметры поездки из ссылки', () => {
  const stay = { city: 'Сочи', start: day(7), end: day(10), guests: '3' }

  expect(readStay(stay)).toEqual({ ...stay, guests: 3, datesReset: false })
})

it('заменяет устаревшие, невозможные и перепутанные даты', () => {
  for (const start of [day(-1), '2099-02-29', day(8), day(7)]) {
    expect(readStay({ start, end: day(7) })).toMatchObject({
      start: day(1),
      end: day(4),
      datesReset: true,
    })
  }
  expect(readStay({ start: '2099-02-29', end: '2099-03-05' })).toMatchObject({
    start: day(1),
    end: day(4),
    datesReset: true,
  })
})

it('игнорирует неизвестные и повторяющиеся значения', () => {
  expect(readStay({ guests: ['2', '3'], city: 'Нет' })).toEqual(readStay({}))
  expect(readFilters({ sort: 'unknown', limit: '-1', view: 'grid' })).toEqual(readFilters({}))
})

it('сохраняет режим карты, сортировку и цену', () => {
  expect(readFilters({ view: 'map', sort: 'price', limit: '7000' })).toEqual({
    map: true,
    top: false,
    sort: 'price',
    limit: 7000,
  })
})

it('включает высокий рейтинг только по значению 9.5', () => {
  expect(readFilters({ rating: '9.5' }).top).toBe(true)
  expect(readFilters({ rating: '1' }).top).toBe(false)
})
