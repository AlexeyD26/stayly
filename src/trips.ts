import type { Trip } from './store'
export function tripStatus(trip: Pick<Trip, 'start' | 'end' | 'cancelled'>, today: string) {
  if (trip.cancelled) return 'Отменена'
  if (today >= trip.end) return 'Завершена'
  return today >= trip.start ? 'В поездке' : 'Предстоит'
}
