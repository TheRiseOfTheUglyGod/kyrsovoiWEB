import { configureStore } from '@reduxjs/toolkit'
import news from '../features/news/newsSlice.js'
import routes from '../features/routes/routesSlice.js'
import gallery from '../features/gallery/gallerySlice.js'
import categories from '../features/categories/categoriesSlice.js'

import auth from '../features/auth/authSlice.js'
import products from '../features/shop/productsSlice.js'
import cart from '../features/cart/cartSlice.js'
import orders from '../features/orders/ordersSlice.js'

// Подключает отдельный редюсер для каждого списка.
export default configureStore({
  reducer: { news, routes, gallery, categories, auth, products, cart, orders },
})
