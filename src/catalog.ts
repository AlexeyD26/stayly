export const hotels = [
  {
    id: 1,
    name: 'Вилла Лагуна',
    city: 'Сочи',
    area: 'Хоста',
    price: 8500,
    rating: 9.6,
    photo: '1566073771259-6a8506099945',
    lat: 43.51,
    lng: 39.87,
    feature: 'Терраса у открытого бассейна и завтраки с видом на море.',
  },
  {
    id: 2,
    name: 'Северный сад',
    city: 'Санкт-Петербург',
    area: 'Центральный район',
    price: 6200,
    rating: 9.3,
    photo: '1611892440504-42a792e24d32',
    lat: 59.93,
    lng: 30.36,
    feature: 'Тихий внутренний двор и уютная гостиная с библиотекой.',
  },
  {
    id: 3,
    name: 'Высота 960',
    city: 'Красная Поляна',
    area: 'Центр',
    price: 11400,
    rating: 9.8,
    photo: '1445019980597-93fa8acb246c',
    lat: 43.68,
    lng: 40.2,
    feature: 'Панорамная терраса в горах и трансфер до подъёмника.',
  },
  {
    id: 4,
    name: 'Слобода',
    city: 'Казань',
    area: 'Вахитовский район',
    price: 4700,
    rating: 9.1,
    photo: '1618773928121-c32242e63f39',
    lat: 55.78,
    lng: 49.12,
    feature: 'Небольшой отель рядом с набережной. В кафе подают домашнюю выпечку.',
  },
  {
    id: 5,
    name: 'Южный берег',
    city: 'Сочи',
    area: 'Адлер',
    price: 9900,
    rating: 9.4,
    photo: '1571896349842-33c89424de2d',
    lat: 43.43,
    lng: 39.92,
    feature: 'Вечерняя подсветка бассейна и спа с сауной.',
  },
  {
    id: 6,
    name: 'Парк Пресня',
    city: 'Москва',
    area: 'Пресненский район',
    price: 7800,
    rating: 9.2,
    photo: '1566665797739-1674de7a421a',
    lat: 55.76,
    lng: 37.56,
    feature: 'Светлые номера с рабочим столом в нескольких минутах от метро.',
  },
  {
    id: 7,
    name: 'Белые ночи',
    city: 'Санкт-Петербург',
    area: 'Петроградская сторона',
    price: 5400,
    rating: 8.9,
    photo: '1582719478250-c89cae4dc85b',
    lat: 59.96,
    lng: 30.31,
    feature: 'Просторные номера на тихой улице рядом с парком.',
  },
  {
    id: 8,
    name: 'Маяк',
    city: 'Сочи',
    area: 'Центральный район',
    price: 7200,
    rating: 9.5,
    photo: '1542314831-068cd1dbfeeb',
    lat: 43.58,
    lng: 39.72,
    feature: 'Тёплый бассейн под открытым небом и прогулочная аллея вдоль моря.',
  },
]
export type Hotel = (typeof hotels)[number]
export const money = (n: number) => n.toLocaleString('ru-RU') + ' ₽'
export function day(offset = 0) {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-')
}
export function nights(start: string, end: string) {
  const count = (Date.parse(end) - Date.parse(start)) / 86400000
  return Number.isInteger(count) && count > 0 ? count : 0
}
export function overlaps(a: string, b: string, c: string, d: string) {
  return a < d && c < b
}
