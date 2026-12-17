import { useEffect } from 'react'
import { Link, useLocation, useOutletContext, useParams } from 'react-router-dom'
import { formatDate } from '../utils.js'
import LoadStatus from './LoadStatus.jsx'
import { useSelector } from 'react-redux'
import { selectNewsById, selectNewsState } from '../features/news/newsSlice.js'
import { selectCategoryById } from '../features/categories/categoriesSlice.js'

// Выводит полный текст новости, выбранной по адресу.
export default function NewsDetail() {
  const { id } = useParams()
  const { state } = useLocation()
  const { setLastViewedId, reloadNews } = useOutletContext()
  const news = useSelector(selectNewsState)
  const item = useSelector(selectNewsById(id))
  const category = useSelector(selectCategoryById(item?.categoryId))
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
      <LoadStatus resource={news} pendingText="Загружаем новость…" onRetry={reloadNews} />
      {news.status === 'idle' && <p>Откройте новость из списка, чтобы загрузить публикации.</p>}
      {!item && news.status === 'ready' && <h1>Новость не найдена</h1>}
      {item && (
        <>
          <article className="article">
            <header className="article-heading">
              <div className="meta">
                {category && <span>{category.name}</span>}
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
              {news.items.filter((record) => record.id !== item.id).slice(0, 3).map((record) => (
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
