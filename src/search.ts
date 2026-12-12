import type { LocationQuery } from 'vue-router'

import { day, hotels, nights } from './catalog'

export const cities = [...new Set(hotels.map((hotel) => hotel.city))]
export const budgets = [5000, 7000, 10000]

function isDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false

  const time = Date.parse(value)
  return Number.isFinite(time) && new Date(time).toISOString().startsWith(value)
}

export function readStay({ city, start, end, guests }: LocationQuery) {
  const valid = isDate(start) && isDate(end) && start >= day() && nights(start, end) > 0

  return {
    datesReset: !valid && (start !== undefined || end !== undefined),
    city: typeof city === 'string' && cities.includes(city) ? city : '',
    start: valid ? start : day(1),
    end: valid ? end : day(4),
    guests: typeof guests === 'string' && /^[1-4]$/.test(guests) ? Number(guests) : 2,
  }
}

export function readFilters({ limit, sort, view, rating }: LocationQuery) {
  return {
    limit: typeof limit === 'string' && budgets.includes(Number(limit)) ? Number(limit) : 0,
    sort: sort === 'price' || sort === 'rating' ? sort : '',
    map: view === 'map',
    top: rating === '9.5',
  }
}

export function hotelLink(id: number, query: LocationQuery, favorites: boolean) {
  return {
    path: '/hotel/' + id,
    query: { ...query, from: favorites ? 'favorites' : undefined },
  }
}
