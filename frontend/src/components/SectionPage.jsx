import { Link } from 'react-router-dom'
import { SECTIONS_URL } from '../config.js'
import useApiResource from '../useApiResource.js'
import LoadStatus from './LoadStatus.jsx'

export default function SectionPage({ slug }) {
  const resource = useApiResource(SECTIONS_URL + '?slug=' + slug)
  const section = resource.data

  if (!section) return <LoadStatus resource={resource} />

  const intro = section.blocks.find((block) => block.key === 'intro')
  return (
    <>
      <header className="page-heading">
        <h1>{section.title}</h1>
        {intro && <p>{intro.body}</p>}
      </header>
      {/* Один шаблон выводит текстовые блоки и, при наличии, изображения раздела. */}
      <div className={slug === 'routes' ? 'route-list' : 'tile-grid'}>
        {section.blocks.filter(({ key }) => key !== 'intro').map(({ key, title, body }) => (
          <section className="content-card" key={key}>
            <h2>{title}</h2>
            <p>{body}</p>
          </section>
        ))}
      </div>
      {section.images.length > 0 && (
        <div className="tile-grid">
          {section.images.map(({ id, path, altText, caption }) => (
            <figure key={id} className="gallery-card">
              <img className="card-media" src={path} alt={altText} width="800" height="450" loading="lazy" />
              <figcaption>{caption}</figcaption>
            </figure>
          ))}
        </div>
      )}
      {slug === 'contacts' && <Link className="button button-green" to="/news">Открыть анонсы заездов</Link>}
    </>
  )
}
