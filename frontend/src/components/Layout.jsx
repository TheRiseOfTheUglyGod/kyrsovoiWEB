import { useEffect, useLayoutEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useMatch } from 'react-router-dom'
import { SECTIONS_URL, sectionPath } from '../config.js'
import { loadNews, useNews } from '../app/newsStore.js'
import useApiResource from '../useApiResource.js'
import LoadStatus from './LoadStatus.jsx'

// Читает последнее выбранное оформление, если браузер разрешает localStorage.
function readTheme() {
  try {
    return localStorage.getItem('veloclub-theme') === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

export default function Layout() {
  const menu = useApiResource(SECTIONS_URL)
  const news = useNews()
  const [theme, setTheme] = useState(readTheme)
  const [lastViewedId, setLastViewedId] = useState(null)
  const { pathname } = useLocation()
  const articleRoute = useMatch('/news/:id')

  const activePage = menu.data?.find((section) => sectionPath(section.slug) === pathname)
  const article = news.data?.find((item) => String(item.id) === articleRoute?.params.id)
  const pageTitle = article?.title || activePage?.title ||
    (pathname === '/editor/news' ? 'Редактор новостей' : null) ||
    (articleRoute ? 'Новость' : null)

  useEffect(() => {
    loadNews()
  }, [])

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

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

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
            {menu.data ? (
              <ul className="site-nav">
                {menu.data.map(({ slug, title }) => (
                  <li key={slug}>
                    <NavLink to={sectionPath(slug)} end={slug !== 'news'}>{title}</NavLink>
                  </li>
                ))}
              </ul>
            ) : <LoadStatus resource={menu} pendingText="Загружаем меню…" />}
          </nav>
          <button type="button" className="theme-toggle" aria-pressed={theme === 'dark'}
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
            Тёмная тема
          </button>
        </div>
      </header>
      <main id="main-content" className="wrap main-content" tabIndex={-1}>
        {/* Страницы берут новости из Redux, а контекст хранит последний просмотр. */}
        <Outlet context={{ lastViewedId, setLastViewedId }} />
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
