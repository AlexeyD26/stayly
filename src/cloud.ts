import { client } from './auth'
import type { Trip } from './store'

function database() {
  if (!client) throw new Error('Supabase не подключён')
  return client
}

const columns = 'id,hotel,start,end,guests,room,total,cancelled'

export async function loadProfile(owner: string) {
  const db = database()

  const [favorites, trips] = await Promise.all([
    db.from('favorites').select('hotel').eq('owner', owner).throwOnError(),
    db
      .from('trips')
      .select(columns)
      .eq('owner', owner)
      .order('created_at', { ascending: false })
      .throwOnError(),
  ])

  return {
    saved: favorites.data.map((row) => row.hotel as number),
    trips: trips.data as Trip[],
  }
}

export async function setFavorite(hotel: number, saved: boolean) {
  const table = database().from('favorites')

  if (saved) await table.insert({ hotel }).throwOnError()
  else await table.delete().eq('hotel', hotel).throwOnError()
}

export async function createTrip({ hotel, start, end, guests, room }: Trip) {
  const { data } = await database()
    .from('trips')
    .insert({ hotel, start, end, guests, room })
    .select(columns)
    .single()
    .throwOnError()

  return data as Trip
}

export async function cancelTrip(id: string) {
  await database()
    .from('trips')
    .update({ cancelled: true })
    .eq('id', id)
    .select('id')
    .single()
    .throwOnError()
}
