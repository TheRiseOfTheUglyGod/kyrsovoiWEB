import { Link, useLocation, useOutletContext, useSearchParams } from 'react-router-dom'
import LoadStatus from './LoadStatus.jsx'
import NewsCard from './NewsCard.jsx'
import { useSelector } from 'react-redux'
import { selectUser } from '../features/auth/authSlice.js'
import { selectNewsById } from '../features/news/newsSlice.js'
import useNewsLoad from '../features/news/useNewsLoad.js'
import { selectCategoriesState } from '../features/categories/categoriesSlice.js'

// Приводит введённый текст и текст новости к одному виду для поиска.
function normalize(text) {
  return text.trim().toLocaleLowerCase('ru').replace(/ё/g, 'е')
}

// Выводит поиск, категории и список новостей из магазина.
export default function NewsList() {
  const { sections, lastViewedId, reloadNews } = useOutletContext()
  const { search } = useLocation()
  const [params, setParams] = useSearchParams()
  const user = useSelector(selectUser)
  const news = useNewsLoad()
  const categories = useSelector(selectCategoriesState)
  const options = categories.items.filter(({ scope, id }) =>
    scope === 'news' || news.items.some((item) => item.categoryId === id))
  const section = sections.items.find(({ slug }) => slug === 'news')
  const viewed = useSelector(selectNewsById(lastViewedId))
  const query = params.get('q') ?? ''
  const selected = params.get('category')
  const category = options.find(({ id, code }) => selected === String(id) || (code && selected === code))
  const categoryId = category ? String(category.id) : ''
  const hasFilters = Boolean(query || category)
  const terms = normalize(query).split(/\s+/).filter(Boolean)

  // Отбирает записи из Redux по категории и всем словам поисковой строки.
  const filtered = news.items.filter((item) => {
    if (category && item.categoryId !== category.id) return false
    const text = normalize([item.title, item.shortText, item.fullText].join(' '))
    return terms.every((term) => text.includes(term))
  })

  // Сохраняет значение фильтра в URL, чтобы его можно было восстановить после перехода.
  function updateFilter(name, value) {
    const next = new URLSearchParams(params)
    if (value) next.set(name, value)
    else next.delete(name)
    setParams(next, { replace: true })
  }

  // Снимает все ограничения поиска.
  function resetFilters() {
    setParams({}, { replace: true })
  }

  return (
    <>
      <header className="page-heading page-tools">
        <div>
          <h1>{section?.title ?? 'Новости и события'}</h1>
          {section && <p>{section.blocks.find(({ key }) => key === 'intro')?.body}</p>}
        </div>
        {user?.role === 'admin' && <Link className="button button-secondary" to="/editor/news">Редактор новостей</Link>}
      </header>
      {viewed && (
        <p className="recent-news">Вы смотрели{' '}
          <Link to={'/news/' + viewed.id} state={{ newsSearch: search }}>{viewed.title}</Link>
        </p>
      )}
      <div className={hasFilters ? 'news-filters has-filters' : 'news-filters'}
        role="search" aria-label="Поиск и фильтр новостей">
        <label>
          Поиск по новостям
          <input type="search" value={query} placeholder="Введите слово или фразу"
            onChange={(event) => updateFilter('q', event.target.value)} />
        </label>
        <label>
          Категория
          <select value={categoryId} onChange={(event) => updateFilter('category', event.target.value)}>
            <option value="">Все категории</option>
            {options.map(({ id, name }) => (
              <option key={id} value={id}>{name}</option>
            ))}
          </select>
        </label>
        {hasFilters && (
          <button type="button" className="button button-secondary" onClick={resetFilters}>
            Сбросить
          </button>
        )}
      </div>
      <section aria-label="Публикации">
        <LoadStatus resource={news} pendingText="Загружаем новости…" onRetry={reloadNews} />
        {categories.error && <LoadStatus resource={categories} />}
        {news.status === 'ready' && (
          <>
            <p className="result-count" role="status">
              {filtered.length > 0 ? 'Найдено: ' + filtered.length : 'Подходящих публикаций нет.'}
            </p>
            <div className="tile-grid">
              {filtered.map((item) => <NewsCard key={item.id} item={item} heading="h2" newsSearch={search} />)}
            </div>
          </>
        )}
      </section>
    </>
  )
}
