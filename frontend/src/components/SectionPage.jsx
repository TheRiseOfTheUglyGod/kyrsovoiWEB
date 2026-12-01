import { Link, useOutletContext } from 'react-router-dom'
import LoadStatus from './LoadStatus.jsx'

// Выводит текстовые блоки текущего раздела.
export default function SectionPage({ slug }) {
  const { sections } = useOutletContext()
  const section = sections.items.find((item) => item.slug === slug)

  if (!section) return sections.status === 'ready'
    ? <h1>Раздел не найден</h1>
    : <LoadStatus resource={sections} />

  const intro = section.blocks.find((block) => block.key === 'intro')
  return (
    <>
      <header className="page-heading">
        <h1>{section.title}</h1>
        {intro && <p>{intro.body}</p>}
      </header>
      {/* Один шаблон выводит текстовые блоки и, при наличии, изображения раздела. */}
      <div className="tile-grid">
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
