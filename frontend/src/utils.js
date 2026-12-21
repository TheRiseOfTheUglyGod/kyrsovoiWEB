// Преобразует дату из базы (ГГГГ-ММ-ДД) в формат ДД.ММ.ГГГГ
export function formatDate(iso) {
  const [year, month, day] = iso.split('-')
  return `${day}.${month}.${year}`
}

export const kinds = { equipment: 'Экипировка', training: 'Тренировки', rental: 'Прокат' }
export const money = value => value.toLocaleString('ru-RU', { style: 'currency', currency: 'RUB', minimumFractionDigits: 0 })
