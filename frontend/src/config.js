// Эти адреса Vite направляет в PHP внутри учебного контейнера.
export const NEWS_URL = '/news-data/news'
export const API_URL = '/api/news.php'
export const SECTIONS_URL = '/api/sections.php?include=content'
export const IMAGES_URL = '/api/images.php'
export const ROUTES_URL = '/api/routes.php'
export const GALLERY_URL = '/api/gallery.php'
export const CATEGORIES_URL = '/api/categories.php'

export function sectionPath(slug) {
  return slug === 'home' ? '/' : '/' + slug
}
