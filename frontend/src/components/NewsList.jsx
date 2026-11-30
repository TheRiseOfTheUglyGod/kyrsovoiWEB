import { Link, useLocation, useOutletContext, useSearchParams } from 'react-router-dom'
import { NEWS_CATEGORIES, SECTIONS_URL } from '../config.js'
import useApiResource from '../useApiResource.js'
import LoadStatus from './LoadStatus.jsx'
import NewsCard from './NewsCard.jsx'
import { loadNews, useNews } from '../app/newsStore.js'

function normalize(text) {
  return text.trim().toLocaleLowerCase('ru').replace(/ё/g, 'е')
}

export default function NewsList() {
  const { lastViewedId } = useOutletContext()
  const { search } = useLocation()
  const [params, setParams] = useSearchParams()
  const news = useNews()
  const section = useApiResource(SECTIONS_URL + '?slug=news')
  const viewed = news.data?.find(({ id }) => id === lastViewedId)
  const query = params.get('q') ?? ''
  const category = Object.keys(NEWS_CATEGORIES).includes(params.get('category')) ? params.get('category') : ''
  const hasFilters = Boolean(query || category)
  const terms = normalize(query).split(/\s+/).filter(Boolean)

  // Отбирает записи из Redux по категории и всем словам поисковой строки.
  const filtered = news.data?.filter((item) => {
    if (category && item.category !== category) return false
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

  return (
    <>
      <header className="page-heading page-tools">
        <div>
          <h1>{section.data?.title ?? 'Новости и события'}</h1>
          {section.data && <p>{section.data.blocks.find(({ key }) => key === 'intro')?.body}</p>}
        </div>
        <Link className="button button-secondary" to="/editor/news">Редактор новостей</Link>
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
          <input type="search" value={query} placeholder="Например, тренировки"
            onChange={(event) => updateFilter('q', event.target.value)} />
        </label>
        <label>
          Категория
          <select value={category} onChange={(event) => updateFilter('category', event.target.value)}>
            <option value="">Все категории</option>
            {Object.entries(NEWS_CATEGORIES).map(([value, title]) => (
              <option key={value} value={value}>{title}</option>
            ))}
          </select>
        </label>
        {hasFilters && (
          <button type="button" className="button button-secondary" onClick={() => setParams({}, { replace: true })}>
            Сбросить
          </button>
        )}
      </div>
      <section aria-label="Публикации">
        <LoadStatus resource={news} pendingText="Загружаем новости…" onRetry={loadNews} />
        {filtered && (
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
