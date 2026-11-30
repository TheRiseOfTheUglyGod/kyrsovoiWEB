import { useEffect } from 'react'
import { Link, useLocation, useOutletContext, useParams } from 'react-router-dom'
import { NEWS_CATEGORIES } from '../config.js'
import { formatDate } from '../utils.js'
import LoadStatus from './LoadStatus.jsx'
import { loadNews, useNews } from '../app/newsStore.js'

export default function NewsDetail() {
  const { id } = useParams()
  const { state } = useLocation()
  const { setLastViewedId } = useOutletContext()
  const news = useNews()
  const item = news.data?.find((record) => String(record.id) === id)
  const viewedId = item?.id

  // Запоминает открытую публикацию, чтобы вывести ссылку в списке новостей.
  useEffect(() => {
    if (viewedId != null) setLastViewedId(viewedId)
  }, [viewedId, setLastViewedId])

  return (
    <div className="article-layout">
      <Link className="text-link back-link" to={{ pathname: '/news', search: state?.newsSearch }}>
        К списку новостей
      </Link>
      <LoadStatus resource={news} pendingText="Загружаем новость…" onRetry={loadNews} />
      {!item && news.data && <h1>Новость не найдена</h1>}
      {item && (
        <>
          <article className="article">
            <header className="article-heading">
              <div className="meta">
                <span>{NEWS_CATEGORIES[item.category]}</span>
                <time dateTime={item.date}>{formatDate(item.date)}</time>
              </div>
              <h1>{item.title}</h1>
            </header>
            <div className="article-content">
              {item.image && <img src={item.image} alt={item.imageAlt ?? ''} width="800" height="450" />}
              <p>{item.fullText}</p>
            </div>
          </article>
          <aside className="related" aria-labelledby="related-title">
            <h2 id="related-title">Другие новости</h2>
            <ul>
              {news.data.filter((record) => record.id !== item.id).slice(0, 3).map((record) => (
                <li key={record.id}>
                  <Link to={'/news/' + record.id} state={{ newsSearch: state?.newsSearch }}>{record.title}</Link>
                </li>
              ))}
            </ul>
          </aside>
        </>
      )}
    </div>
  )
}
