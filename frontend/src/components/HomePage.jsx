import { Link } from 'react-router-dom'
import { SECTIONS_URL } from '../config.js'
import useApiResource from '../useApiResource.js'
import LoadStatus from './LoadStatus.jsx'
import NewsCard from './NewsCard.jsx'
import { loadNews, useNews } from '../app/newsStore.js'

export default function HomePage() {
  const home = useApiResource(SECTIONS_URL + '?slug=home')
  const routes = useApiResource(SECTIONS_URL + '?slug=routes')
  const news = useNews()
  const blocks = home.data?.blocks ?? []
  const intro = blocks.find((block) => block.key === 'intro')
  const latest = blocks.find((block) => block.key === 'latest')
  const routeSummary = blocks.find((block) => block.key === 'routes')

  return (
    <>
      {/* Три информационных блока главной — о клубе, новости и маршруты. */}
      <section className="hero" aria-labelledby="home-title">
        <div className="hero-copy">
          <h1 id="home-title">Велоклуб<br /> в Муроме</h1>
          {intro ? <p>{intro.body}</p> : <LoadStatus resource={home} />}
          <div className="hero-actions">
            <Link className="button button-primary" to="/routes">Смотреть маршруты</Link>
            <Link className="button button-outline" to="/about">О клубе</Link>
          </div>
        </div>
        <div className="hero-visual">
          <img className="hero-media" src="/images/club-ride.png" width="1536" height="1024"
            alt="Группа велосипедистов на дороге вдоль реки" />
        </div>
      </section>

      <section className="home-section" aria-labelledby="latest-title">
        <div className="section-heading">
          <h2 id="latest-title">{latest?.title ?? 'Последние новости'}</h2>
          <Link className="text-link" to="/news">Все новости</Link>
        </div>
        <LoadStatus resource={news} pendingText="Загружаем новости…" onRetry={loadNews} />
        {news.data?.length === 0 && <p className="status">Публикаций пока нет.</p>}
        {news.data && (
          <div className="tile-grid">
            {news.data.slice(0, 3).map((item) => <NewsCard key={item.id} item={item} />)}
          </div>
        )}
      </section>

      <section className="home-section home-routes" aria-labelledby="routes-title">
        <div className="section-heading">
          <div>
            <h2 id="routes-title">{routeSummary?.title ?? 'Рекомендуемые маршруты'}</h2>
            {routeSummary && <p>{routeSummary.body}</p>}
          </div>
          <Link className="text-link" to="/routes">Все маршруты</Link>
        </div>
        <LoadStatus resource={routes} pendingText="Загружаем маршруты…" />
        {routes.data && (
          <ul className="route-list">
            {routes.data.blocks.map(({ key, title, body }) => (
              <li key={key}>
                <h3>{title}</h3>
                <p>{body}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}
