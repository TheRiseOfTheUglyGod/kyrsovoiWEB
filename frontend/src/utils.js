// Преобразует дату из базы (ГГГГ-ММ-ДД) в формат ДД.ММ.ГГГГ
export function formatDate(iso) {
  const [year, month, day] = iso.split('-')
  return `${day}.${month}.${year}`
}
