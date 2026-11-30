import { Link } from 'react-router-dom'
import { NEWS_CATEGORIES } from '../config.js'
import { formatDate } from '../utils.js'

export default function NewsCard({ item, heading: Heading = 'h3', newsSearch }) {
  return (
    <article className="news-card">
      {item.image && (
        <img className="card-media" src={item.image} width="800" height="450" alt="" loading="lazy" />
      )}
      <div className="card-content">
        <div className="meta">
          <span>{NEWS_CATEGORIES[item.category]}</span>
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
