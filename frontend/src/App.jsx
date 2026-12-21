import { useEffect, useRef, useState } from 'react'
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import axios from 'axios'
import store from './app/store.js'
import { Provider, useDispatch, useSelector } from 'react-redux'
import { selectNewsState, setNews } from './features/news/newsSlice.js'
import { loadNews } from './features/news/useNewsLoad.js'
import { setRoutes, setRoutesError } from './features/routes/routesSlice.js'
import { setGallery, setGalleryError } from './features/gallery/gallerySlice.js'
import { setCategories, setCategoriesError } from './features/categories/categoriesSlice.js'
import { API_URL, CATEGORIES_URL, GALLERY_URL, IMAGES_URL, ROUTES_URL, SECTIONS_URL } from './config.js'
import Layout from './components/Layout.jsx'
import HomePage from './components/HomePage.jsx'
import NewsList from './components/NewsList.jsx'
import NewsDetail from './components/NewsDetail.jsx'
import SectionPage from './components/SectionPage.jsx'
import NewsEditor from './components/NewsEditor.jsx'
import RoutesPage from './components/RoutesPage.jsx'
import RouteDetail from './components/RouteDetail.jsx'
import GalleryPage from './components/GalleryPage.jsx'

import { AUTH_URL, CART_URL, PRODUCTS_URL } from './config.js'
import { selectUser, setAuthLoading, setAuthError, setUser, clearUser } from './features/auth/authSlice.js'
import { setProducts, setProductsLoading, setProductsError } from './features/shop/productsSlice.js'
import { setCart, setCartLoading, setCartError, clearCart } from './features/cart/cartSlice.js'
import { setOrders } from './features/orders/ordersSlice.js'
import LoginPage, { AdminOnly } from './components/LoginPage.jsx'
import ShopPage from './components/ShopPage.jsx'
import CartPage from './components/CartPage.jsx'
import OrdersPage from './components/OrdersPage.jsx'
import AdminPage from './components/AdminPage.jsx'

const pending = { items: [], status: 'loading', error: null }

// Берёт из ответа PHP сообщение для пользователя.
function errorText(error) {
  return error.response?.data?.error || 'Не удалось выполнить запрос. Проверьте подключение к стенду.'
}

// Загружает данные сайта и передаёт их страницам.
function AppRoutes() {
  const dispatch = useDispatch()
  const { items: news } = useSelector(selectNewsState)
  const [sections, setSections] = useState(pending)
  const [images, setImages] = useState(pending)
  const newsWrite = useRef(false)

  const user = useSelector(selectUser)

  // При смене пользователя отменяем чтение корзины прежнего владельца.
  useEffect(() => {
    if (!user) return
    const controller = new AbortController()
    dispatch(setCartLoading())
    axios.get(CART_URL, { signal: controller.signal })
      .then(({ data }) => dispatch(setCart(data)))
      .catch(error => {
        if (!controller.signal.aborted) dispatch(setCartError(errorText(error)))
      })
    return () => controller.abort()
  }, [dispatch, user])

  async function login(fields) {
    const { data } = await axios.post(AUTH_URL, fields)
    dispatch(setUser(data.user))
  }

  function resetAccount() {
    dispatch(clearUser())
    dispatch(clearCart())
    dispatch(setOrders([]))
  }

  async function logout() {
    await axios.delete(AUTH_URL)
    resetAccount()
  }

  // Загружает основные списки один раз при открытии сайта.
  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    dispatch(setAuthLoading())
    dispatch(setProductsLoading())
    axios.get(AUTH_URL, { signal })
      .then(({ data }) => dispatch(setUser(data.user)))
      .catch(error => { if (!signal.aborted) dispatch(setAuthError(errorText(error))) })
    axios.get(PRODUCTS_URL, { signal })
      .then(({ data }) => dispatch(setProducts(data)))
      .catch(error => { if (!signal.aborted) dispatch(setProductsError(errorText(error))) })
    axios.get(ROUTES_URL, { signal })
      .then(({ data }) => dispatch(setRoutes(data)))
      .catch((error) => { if (!signal.aborted) dispatch(setRoutesError(errorText(error))) })
    axios.get(GALLERY_URL, { signal })
      .then(({ data }) => dispatch(setGallery(data)))
      .catch((error) => { if (!signal.aborted) dispatch(setGalleryError(errorText(error))) })
    axios.get(CATEGORIES_URL, { signal })
      .then(({ data }) => dispatch(setCategories(data)))
      .catch((error) => { if (!signal.aborted) dispatch(setCategoriesError(errorText(error))) })
    axios.get(SECTIONS_URL, { signal })
      .then(({ data }) => setSections({ items: data, status: 'ready', error: null }))
      .catch((error) => {
        if (!signal.aborted) setSections({ items: [], status: 'error', error: errorText(error) })
      })
    axios.get(IMAGES_URL, { signal })
      .then(({ data }) => setImages({ items: data, status: 'ready', error: null }))
      .catch((error) => {
        if (!signal.aborted) setImages({ items: [], status: 'error', error: errorText(error) })
      })
    return () => controller.abort()
  }, [dispatch])

  // Повторяет загрузку новостей после сбоя.
  function reloadNews() {
    loadNews(dispatch, true)
  }

  // Отправляет форму в PHP и кладёт сохранённую новость в магазин.
  async function saveNews(fields, id) {
    if (newsWrite.current) throw new Error('Дождитесь завершения предыдущей операции.')
    newsWrite.current = true
    try {
      const { data } = id === undefined ? await axios.post(API_URL, fields) : await axios.put(API_URL + '?id=' + id, fields)
      const items = [...news.filter((item) => item.id !== data.id), data]
      items.sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
      dispatch(setNews(items))
    } catch (error) {
      throw new Error(error.response ? errorText(error) : 'Не удалось сохранить новость. Проверьте подключение к стенду.')
    } finally {
      newsWrite.current = false
    }
  }

  // Удаляет запись в PHP и убирает её из списка новостей.
  async function deleteNews(id) {
    if (newsWrite.current) throw new Error('Дождитесь завершения предыдущей операции.')
    newsWrite.current = true
    try {
      await axios.delete(API_URL, { params: { id } })
      dispatch(setNews(news.filter((item) => item.id !== id)))
    } catch (error) {
      throw new Error(errorText(error))
    } finally {
      newsWrite.current = false
    }
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout logout={logout} sections={sections} reloadNews={reloadNews} />}>
          <Route index element={<HomePage />} />
          <Route path="about" element={<SectionPage slug="about" />} />
          <Route path="news" element={<NewsList />} />
          <Route path="news/:id" element={<NewsDetail />} />
          <Route path="routes" element={<RoutesPage />} />
          <Route path="routes/:id" element={<RouteDetail />} />
          <Route path="gallery" element={<GalleryPage />} />
          <Route path="contacts" element={<SectionPage slug="contacts" />} />
          <Route path="login" element={<LoginPage login={login} />} />
          <Route path="shop" element={<ShopPage />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="admin" element={<AdminOnly>
            <AdminPage images={images} saveNews={saveNews} deleteNews={deleteNews} />
          </AdminOnly>} />
          <Route path="editor/news" element={<AdminOnly>
            <NewsEditor images={images} onSave={saveNews} onDelete={deleteNews} />
          </AdminOnly>} />
          <Route path="*" element={
            <section className="page-heading">
              <h1>Страница не найдена</h1>
              <Link className="text-link" to="/">На главную</Link>
            </section>
          } />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

// Подключает общий магазин ко всем страницам.
export default function App() {
  return <Provider store={store}><AppRoutes /></Provider>
}
