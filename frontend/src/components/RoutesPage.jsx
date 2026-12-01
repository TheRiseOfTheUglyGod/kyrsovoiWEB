import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useSelector } from '../app/redux.jsx'
import { selectRoutesState } from '../features/routes/routesSlice.js'
import { selectCategoriesState } from '../features/categories/categoriesSlice.js'
import LoadStatus from './LoadStatus.jsx'

// Выводит маршруты из магазина и фильтрует их по категории из базы.
export default function RoutesPage() {
  const routes = useSelector(selectRoutesState)
  const categories = useSelector(selectCategoriesState)
  const [categoryId, setCategoryId] = useState(null)
  const options = categories.items.filter(({ id, scope }) =>
    scope === 'routes' || routes.items.some((route) => route.categoryId === id))
  const items = categoryId === null ? routes.items : routes.items.filter((route) => route.categoryId === categoryId)

  // Меняет категорию и обновляет видимый список маршрутов.
  function filterRoutes(id) {
    setCategoryId(id)
  }

  return (
    <>
      <header className="page-heading">
        <h1>Маршруты</h1>
        <p>Подберите маршрут по дистанции, месту старта и уровню подготовки.</p>
      </header>
      <section className="catalog-filter" aria-label="Категории маршрутов">
        <button type="button" className="button button-secondary" aria-pressed={categoryId === null}
          onClick={() => filterRoutes(null)}>Все маршруты</button>
        {options.map(({ id, name }) => (
          <button key={id} type="button" className="button button-secondary" aria-pressed={categoryId === id}
            onClick={() => filterRoutes(id)}>{name}</button>
        ))}
        <LoadStatus resource={categories} pendingText="Загружаем категории…" />
      </section>
      <section aria-label="Список маршрутов">
        <LoadStatus resource={routes} pendingText="Загружаем маршруты…" />
        {routes.status === 'ready' && (
          <>
            <p className="result-count" role="status">{items.length ? 'Найдено: ' + items.length : 'Маршрутов в этой категории пока нет.'}</p>
            <div className="tile-grid">
              {items.map((route) => (
                <article key={route.id} className="content-card">
                  <p className="meta">{route.distanceKm} км · {options.find(({ id }) => id === route.categoryId)?.name}</p>
                  <h2><Link className="text-link" to={'/routes/' + route.id}>{route.title}</Link></h2>
                  <p>Старт — {route.startPoint}</p>
                </article>
              ))}
            </div>
          </>
        )}
      </section>
    </>
  )
}
