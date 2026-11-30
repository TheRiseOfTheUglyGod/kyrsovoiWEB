// Относительные адреса Vite проксирует в PHP внутри учебного контейнера.
export const API_URL = '/api/news.php'
export const SECTIONS_URL = '/api/sections.php'
export const IMAGES_URL = '/api/images.php'

export const NEWS_CATEGORIES = {
  rides: 'Заезды и гонки',
  training: 'Тренировки',
  education: 'Обучение',
  maintenance: 'Обслуживание',
}

export function sectionPath(slug) {
  return slug === 'home' ? '/' : '/' + slug
}
