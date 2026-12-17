import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectCategoryById } from '../features/categories/categoriesSlice.js'
import { formatDate } from '../utils.js'

// Выводит карточку новости и название категории из магазина.
export default function NewsCard({ item, heading: Heading = 'h3', newsSearch }) {
  const category = useSelector(selectCategoryById(item.categoryId))
  return (
    <article className="news-card">
      {item.image && (
        <Link to={'/news/' + item.id} state={{ newsSearch }} aria-label={'Читать новость: ' + item.title}>
          <img className="card-media" src={item.image} width="800" height="450" alt="" loading="lazy" />
        </Link>
      )}
      <div className="card-content">
        <div className="meta">
          {category && <span>{category.name}</span>}
          <time dateTime={item.date}>{formatDate(item.date)}</time>
        </div>
        <Heading className="card-title">
          <Link to={'/news/' + item.id} state={{ newsSearch }}>{item.title}</Link>
        </Heading>
        <p>{item.shortText}</p>
      </div>
    </article>
  )
}
