import { useEffect, useRef, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectGalleryById, selectGalleryState } from '../features/gallery/gallerySlice.js'
import { selectCategoriesState } from '../features/categories/categoriesSlice.js'
import LoadStatus from './LoadStatus.jsx'

// Выводит карточки галереи, фильтр и увеличенную фотографию.
export default function GalleryPage() {
  const { sections } = useOutletContext()
  const gallery = useSelector(selectGalleryState)
  const categories = useSelector(selectCategoriesState)
  const [categoryId, setCategoryId] = useState(null)
  const [photoId, setPhotoId] = useState(null)
  const dialog = useRef(null)
  const photo = useSelector(selectGalleryById(photoId))
  const photoCategory = categories.items.find(({ id }) => id === photo?.categoryId)
  const intro = sections.items.find(({ slug }) => slug === 'gallery')?.blocks.find(({ key }) => key === 'intro')
  const options = categories.items.filter(({ scope, id }) =>
    scope === 'gallery' || gallery.items.some((item) => item.categoryId === id))
  const items = categoryId === null ? gallery.items : gallery.items.filter((item) => item.categoryId === categoryId)

  // Открывает окно увеличенной фотографии после вывода в разметку.
  useEffect(() => {
    const popup = dialog.current
    if (!popup || popup.open) return
    if (typeof popup.showModal === 'function') popup.showModal()
    else popup.setAttribute('open', '')
  }, [photo])

  // Меняет категорию и обновляет сетку фотографий.
  function filterGallery(id) {
    setCategoryId(id)
  }

  // Выбирает фотографию для увеличенного просмотра.
  function openPhoto(id) {
    setPhotoId(id)
  }

  // Закрывает окно и возвращает фокус на выбранную фотографию.
  function closePhoto() {
    dialog.current?.close?.()
    setPhotoId(null)
  }

  // Закрывает окно по Escape.
  function cancelPhoto(event) {
    event.preventDefault()
    closePhoto()
  }

  // Закрывает окно по клику на затемнённую область.
  function clickBackdrop(event) {
    if (event.target === event.currentTarget) closePhoto()
  }

  return (
    <>
      <header className="page-heading">
        <h1>Галерея</h1>
        {intro && <p>{intro.body}</p>}
      </header>
      <section className="catalog-filter" aria-label="Категории фотографий">
        <button type="button" className="button button-secondary" aria-pressed={categoryId === null}
          onClick={() => filterGallery(null)}>Все фотографии</button>
        {options.map(({ id, name }) => (
          <button key={id} type="button" className="button button-secondary" aria-pressed={categoryId === id}
            onClick={() => filterGallery(id)}>{name}</button>
        ))}
        <LoadStatus resource={categories} pendingText="Загружаем категории…" />
      </section>
      <section aria-label="Фотографии клуба">
        <LoadStatus resource={gallery} pendingText="Загружаем фотографии…" />
        {gallery.status === 'ready' && (
          <>
            <p className="result-count" role="status">{items.length ? 'Найдено: ' + items.length : 'Фотографий в этой категории пока нет.'}</p>
            <div className="tile-grid">
              {items.map(({ id, path, title, description, categoryId: itemCategory }) => (
                <figure key={id} className="gallery-card gallery-photo">
                  <button type="button" className="gallery-image-button" aria-label={'Увеличить: ' + title}
                    onClick={() => openPhoto(id)}>
                    <img className="card-media" src={path} alt="" width="900" height="570" loading="lazy" />
                  </button>
                  <figcaption>
                    <div className="meta">{options.find(({ id: optionId }) => optionId === itemCategory)?.name}</div>
                    <h2>{title}</h2>
                    <p>{description}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </>
        )}
      </section>
      {photo && (
        <dialog ref={dialog} className="gallery-dialog" aria-labelledby="gallery-photo-title"
          onCancel={cancelPhoto} onClick={clickBackdrop}>
          <div className="gallery-dialog-content">
            <div className="page-tools gallery-dialog-heading">
              <h2 id="gallery-photo-title">{photo.title}</h2>
              <button type="button" className="button button-secondary" onClick={closePhoto} autoFocus>Закрыть</button>
            </div>
            <img className="gallery-dialog-image" src={photo.path} alt={photo.description} />
            {photoCategory && <p className="meta">{photoCategory.name}</p>}
            <p>{photo.description}</p>
            {photo.details && <p>{photo.details}</p>}
            <p><a className="text-link" href={photo.path} target="_blank" rel="noopener noreferrer">Открыть в полном размере</a></p>
          </div>
        </dialog>
      )}
    </>
  )
}
