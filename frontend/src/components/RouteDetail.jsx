import { Link, useParams } from 'react-router-dom'
import { useSelector } from '../app/redux.jsx'
import { selectRoutesById, selectRoutesState } from '../features/routes/routesSlice.js'
import { selectCategoryById } from '../features/categories/categoriesSlice.js'
import LoadStatus from './LoadStatus.jsx'

// Выводит параметры, описание и рекомендации выбранного маршрута.
export default function RouteDetail() {
  const { id } = useParams()
  const routes = useSelector(selectRoutesState)
  const route = useSelector(selectRoutesById(id))
  const category = useSelector(selectCategoryById(route?.categoryId))

  return (
    <div className="article-layout">
      <Link to="/routes" className="text-link back-link">К списку маршрутов</Link>
      <LoadStatus resource={routes} pendingText="Загружаем маршрут…" />
      {!route && routes.status === 'ready' && <h1>Маршрут не найден</h1>}
      {route && (
        <article className="route-detail">
          <header className="page-heading">
            <h1>{route.title}</h1>
            <p>{route.distanceKm} км · Старт — {route.startPoint}{category && ' · ' + category.name}</p>
          </header>
          <section className="content-card">
            <h2>Описание маршрута</h2>
            <p>{route.description}</p>
          </section>
          <section className="content-card">
            <h2>Что учесть перед выездом</h2>
            <p>{route.details}</p>
          </section>
        </article>
      )}
    </div>
  )
}
