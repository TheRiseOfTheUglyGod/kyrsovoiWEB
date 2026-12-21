import { useEffect, useLayoutEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useMatch } from 'react-router-dom'
import { sectionPath } from '../config.js'
import { useSelector } from 'react-redux'
import { selectNewsById } from '../features/news/newsSlice.js'
import { selectRoutesById } from '../features/routes/routesSlice.js'
import { selectUser } from '../features/auth/authSlice.js'
import { selectCartCount } from '../features/cart/cartSlice.js'
import LoadStatus from './LoadStatus.jsx'

// Читает последнее выбранное оформление, если браузер разрешает localStorage.
function readTheme() {
  try {
    return localStorage.getItem('veloclub-theme') === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

// Выводит общую шапку, меню, текущую страницу и подвал.
export default function Layout({ sections, reloadNews, logout }) {
  const user = useSelector(selectUser)
  const count = useSelector(selectCartCount)
  const [logoutError, setLogoutError] = useState(false)
  const [theme, setTheme] = useState(readTheme)
  const [lastViewedId, setLastViewedId] = useState(null)
  const { pathname } = useLocation()
  const articleRoute = useMatch('/news/:id')
  const routeMatch = useMatch('/routes/:id')

  const activePage = sections.items.find((section) => sectionPath(section.slug) === pathname)
  const article = useSelector(selectNewsById(articleRoute?.params.id))
  const route = useSelector(selectRoutesById(routeMatch?.params.id))
  const titles = { '/admin': 'Админ-панель', '/login': 'Вход', '/orders': 'Мои заказы', '/cart': 'Корзина' }
  const pageTitle = titles[pathname] || article?.title || route?.title || activePage?.title ||
    (pathname === '/editor/news' ? 'Редактор новостей' : null) ||
    (articleRoute ? 'Новость' : null)

  // Меняет палитру страницы и запоминает выбор для следующего открытия.
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem('veloclub-theme', theme)
    } catch {
      // Цвета меняются и при недоступном localStorage.
    }
  }, [theme])

  // Синхронизирует заголовок вкладки с маршрутом и загруженной публикацией.
  useEffect(() => {
    document.title = pageTitle ? pageTitle + ' · Велоклуб' : 'Велоклуб'
  }, [pageTitle])

  // При переходе на другую страницу возвращает прокрутку к её началу.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  // Переключает светлое и тёмное оформление.
  function toggleTheme() {
    setTheme((current) => current === 'dark' ? 'light' : 'dark')
  }

  return (
    <div className="site">
      <a className="skip-link" href="#main-content">К содержимому</a>
      {/* Шапка и подвал общие для всех маршрутов. Меню приходит из SQLite. */}
      <header className="site-header">
        <div className="wrap header-inner">
          <Link className="wordmark" to="/">
            <span className="club-mark" aria-hidden="true">В</span>
            Велоклуб
          </Link>
          <nav aria-label="Разделы сайта">
            {sections.status === 'ready' ? (
              <ul className="site-nav">
                {sections.items.map(({ slug, title }) => (
                  <li key={slug}>
                    <NavLink to={sectionPath(slug)} end={slug !== 'news' && slug !== 'routes'}>{title}</NavLink>
                  </li>
                ))}
              </ul>
            ) : <LoadStatus resource={sections} pendingText="Загружаем меню…" />}
          </nav>
          <div className="auth-actions">
            {user ? <>
              <span className="badge-role">{user.login} ({user.role})</span>
              {user.role === 'admin' && <Link className="text-link" to="/admin">Админ-панель</Link>}
              <Link className="text-link" to="/orders">Мои заказы</Link>
              <Link className="text-link" to="/cart">Корзина ({count})</Link>
              <button type="button" className="theme-toggle" onClick={async () => {
                setLogoutError(false)
                try { await logout() } catch { setLogoutError(true) }
              }}>Выйти</button>
              {logoutError && <span role="alert">Ошибка выхода</span>}
            </> : <Link className="button button-green" to="/login">Войти</Link>}
            <button type="button" className="theme-toggle" aria-pressed={theme === 'dark'}
              onClick={toggleTheme}>
              Тёмная тема
            </button>
          </div>
        </div>
      </header>
      <main id="main-content" className="wrap main-content" tabIndex={-1}>
        {/* Страницы берут новости из Redux, а контекст хранит последний просмотр. */}
        <Outlet context={{ sections, lastViewedId, setLastViewedId, reloadNews }} />
      </main>
      <footer className="site-footer">
        <div className="wrap footer-inner">
          <Link className="wordmark" to="/">Велоклуб</Link>
          <Link to="/contacts">Как присоединиться к поездке</Link>
        </div>
      </footer>
    </div>
  )
}
