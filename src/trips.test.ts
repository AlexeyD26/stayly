import { it, expect } from 'vitest'
import { tripStatus } from './trips'

const trip = { start: '2027-01-03', end: '2027-01-05', cancelled: false }

it('меняет статус в день заезда и выезда', () => {
  expect(tripStatus(trip, '2027-01-02')).toBe('Предстоит')
  expect(tripStatus(trip, trip.start)).toBe('В поездке')
  expect(tripStatus(trip, trip.end)).toBe('Завершена')
})

it('сохраняет статус отмены после выезда', () =>
  expect(tripStatus({ ...trip, cancelled: true }, trip.end)).toBe('Отменена'))
