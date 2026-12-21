import { useEffect, useState } from 'react'
import { NavLink, useSearchParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import axios from 'axios'
import { ROUTES_URL, GALLERY_URL, PRODUCTS_URL, CART_URL } from '../config.js'
import { selectCategoriesState } from '../features/categories/categoriesSlice.js'
import { selectRoutesState, setRoutes } from '../features/routes/routesSlice.js'
import { selectGalleryState, setGallery } from '../features/gallery/gallerySlice.js'
import { selectProductsState, setProducts } from '../features/shop/productsSlice.js'
import { setCart } from '../features/cart/cartSlice.js'
import { kinds, money } from '../utils.js'
import NewsEditor from './NewsEditor.jsx'
import { OrdersAdmin } from './OrdersPage.jsx'
import LoadStatus from './LoadStatus.jsx'

const tabs = { news: 'Новости', routes: 'Маршруты', gallery: 'Галерея', products: 'Товары', orders: 'Заказы' }
const title = ['title', 'Название', 160]
const category = ['categoryId', 'Категория', 'select']
const description = ['description', 'Описание', 2000]
const catalogs = {
  routes: {
    url: ROUTES_URL, select: selectRoutesState, save: setRoutes,
    fields: [title, category, ['distanceKm', 'Дистанция, км', 'number'], ['startPoint', 'Место старта', 255],
      ['description', 'Описание', 4000], ['details', 'Подробности', 8000]],
  },
  gallery: {
    url: GALLERY_URL, select: selectGalleryState, save: setGallery,
    fields: [title, category, ['photo', 'Фотография', 'file'], description, ['details', 'Подробности', 4000, true]],
  },
  products: {
    url: PRODUCTS_URL, select: selectProductsState, save: setProducts,
    fields: [title, ['kind', 'Тип товара', 'select'], ['price', 'Цена, ₽', 'number'], description,
      ['imagePath', 'Путь к изображению', 255, true]],
  },
}

function PhotoPicker({ current }) {
  const [preview, setPreview] = useState('')
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview)
  }, [preview])

  function choose(event) {
    const input = event.target
    const file = input.files[0]
    const tooLarge = file && file.size > 8 * 1024 * 1024
    input.setCustomValidity(tooLarge ? 'Выберите файл до 8 МБ' : '')
    if (tooLarge) input.reportValidity()
    setPreview(file && !tooLarge ? URL.createObjectURL(file) : '')
  }

  return <div>
    <label>{current ? 'Заменить фотографию' : 'Фотография'}
      <input type="file" name="photo" accept="image/jpeg,image/png,image/webp" required={!current}
        aria-describedby="photo-help" onChange={choose} />
    </label>
    <small id="photo-help">JPEG, PNG или WebP до 8 МБ и 24 Мп. {current && 'Без нового файла сохранится прежний снимок.'}</small>
    {(preview || current) && <img className="photo-preview" src={preview || current} alt="Предпросмотр фотографии" />}
  </div>
}

// У трёх каталогов общий цикл редактирования, состав полей задаётся выше.
function CatalogEditor({ tab }) {
  const { url, select, save, fields } = catalogs[tab]
  const resource = useSelector(select)
  const categories = useSelector(selectCategoriesState)
  const dispatch = useDispatch()
  const [record, setRecord] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function write(id, body) {
    if (!body && !window.confirm('Удалить запись? Это действие нельзя отменить.')) return
    setBusy(true)
    setError('')
    setMessage('')
    try {
      if (!body) await axios.delete(url, { params: { id } })
      else if (body instanceof FormData) await axios.post(url, body, { params: { id } })
      else if (id) await axios.put(url, body, { params: { id } })
      else await axios.post(url, body)
      setRecord(null)
      setMessage(body ? 'Запись сохранена' : 'Запись удалена')
      dispatch(save((await axios.get(url)).data))
      if (tab === 'products') dispatch(setCart((await axios.get(CART_URL)).data))
    } catch (e) {
      setError(e.response?.data?.error || 'Ошибка запроса. Обновите список.')
    } finally { setBusy(false) }
  }

  function submit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    if (tab === 'gallery' && form.get('photo')?.name) {
      write(record.id, form)
      return
    }
    form.delete('photo')
    const body = Object.fromEntries(form)
    if (tab === 'gallery') body.path = record.path
    for (const [key, , type] of fields) {
      if (type === 'file') continue
      if (type === 'number' || key === 'categoryId') body[key] = Number(body[key])
      else body[key] = body[key].trim() || null
    }
    write(record.id, body)
  }

  function start(item) {
    setRecord(item)
    setError('')
    setMessage('')
  }

  return <div className="editor-layout">
    <header className="page-heading page-tools">
      <h1>{tabs[tab]}</h1>
      <button className="button button-green" type="button" disabled={busy || !!record} onClick={() => start({})}>Добавить</button>
    </header>
    <LoadStatus resource={resource} />
    {tab !== 'products' && <LoadStatus resource={categories} />}
    {message && <p role="status">{message}</p>}
    {error && <p role="alert" className="status-error">{error}</p>}
    {record && <form className="editor-form" onSubmit={submit}>
      <h2>{record.id ? 'Редактирование' : 'Новая запись'}</h2>
      <fieldset disabled={busy}>
        {fields.map(([name, label, type, optional]) => {
          if (type === 'file') return <PhotoPicker key={name} current={record.path} />
          const props = { name, defaultValue: record[name] ?? '', required: !optional }
          return <label key={name}>{label}{optional && ' (необязательно)'}
            {type === 'select' ? <select {...props}>
              <option value="">Выберите значение</option>
              {name === 'kind' ? Object.entries(kinds).map(([key, text]) => <option key={key} value={key}>{text}</option>) :
                categories.items.filter(item => item.scope === tab).map(item =>
                  <option key={item.id} value={item.id}>{item.name}</option>)}
            </select> : type === 'number' ? <input {...props} type="number" min="0.01" step="0.01" /> :
              type > 255 ? <textarea {...props} rows={4} maxLength={type} /> :
                <input {...props} maxLength={type} placeholder={type === 255 && name !== 'startPoint' ? '/images/… или https://…' : ''} />}
          </label>
        })}
        <div className="editor-actions">
          <button type="submit" className="button button-green">Сохранить</button>
          <button type="button" className="button button-secondary" onClick={() => start(null)}>Отмена</button>
        </div>
      </fieldset>
    </form>}
    {!record && <ul className="editor-list">
      {resource.items.map(item => <li className="editor-record" key={item.id}>
        <div className="editor-record-row">
          <div className="editor-record-info">
            <strong>{item.title}</strong>
            <div className="meta">{item.price ? money(item.price) : item.path || item.startPoint}</div>
          </div>
          <div className="editor-actions">
            <button type="button" className="button button-secondary" disabled={busy} onClick={() => start(item)}>Изменить</button>
            <button type="button" className="button button-danger" disabled={busy} onClick={() => write(item.id)}>Удалить</button>
          </div>
        </div>
      </li>)}
    </ul>}
  </div>
}

export default function AdminPage({ images, saveNews, deleteNews }) {
  const [params] = useSearchParams()
  const tab = Object.keys(tabs).includes(params.get('tab')) ? params.get('tab') : 'news'
  return <>
    <nav className="catalog-filter admin-tabs" aria-label="Админ-панель">
      {Object.entries(tabs).map(([key, label]) =>
        <NavLink key={key} to={'/admin?tab=' + key} aria-current={key === tab ? 'page' : false}
          className={'button ' + (key === tab ? 'button-green' : 'button-secondary')}>{label}</NavLink>)}
    </nav>
    {tab === 'news' ? <NewsEditor images={images} onSave={saveNews} onDelete={deleteNews} /> :
      tab === 'orders' ? <OrdersAdmin /> : <CatalogEditor key={tab} tab={tab} />}
  </>
}
