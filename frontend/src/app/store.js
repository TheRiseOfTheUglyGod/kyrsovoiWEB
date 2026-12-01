import { combineReducers, legacy_createStore as createStore } from '../vendor/redux/redux.mjs'
import news from '../features/news/newsSlice.js'
import routes from '../features/routes/routesSlice.js'
import gallery from '../features/gallery/gallerySlice.js'
import categories from '../features/categories/categoriesSlice.js'

export default createStore(combineReducers({ news, routes, gallery, categories }))
