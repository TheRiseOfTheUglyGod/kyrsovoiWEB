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

export const AUTH_URL = '/api/auth.php'
export const PRODUCTS_URL = '/api/products.php'
export const CART_URL = '/api/cart.php'
export const ORDERS_URL = '/api/orders.php'
