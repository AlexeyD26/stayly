import { it, expect } from 'vitest'
import { nextDay, nights, overlaps } from './catalog'

it('учитывает високосный день', () => expect(nights('2028-02-28', '2028-03-01')).toBe(2))

it('отклоняет неверные даты', () => {
  expect(nights('', '')).toBe(0)
  expect(nights('2027-01-02', '2027-01-01')).toBe(0)
})

it('разрешает заезд в день выезда', () => {
  expect(overlaps('2027-01-01', '2027-01-03', '2027-01-03', '2027-01-04')).toBe(false)
  expect(overlaps('2027-01-01', '2027-01-05', '2027-01-03', '2027-01-04')).toBe(true)
})

it('переносит выезд на следующий день на границе месяца и года', () => {
  expect(nextDay('2028-02-28')).toBe('2028-02-29')
  expect(nextDay('2028-12-31')).toBe('2029-01-01')
})
