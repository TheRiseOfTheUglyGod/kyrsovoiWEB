import { useState } from 'react'
import { Link } from 'react-router-dom'
import { deleteNews, loadNews, newsError, saveNews, useNews } from '../app/newsStore.js'
import { IMAGES_URL, NEWS_CATEGORIES } from '../config.js'
import useApiResource from '../useApiResource.js'
import { formatDate } from '../utils.js'
import LoadStatus from './LoadStatus.jsx'

function NewsEditorForm({ record, busy, onSubmit, onCancel }) {
  const images = useApiResource(IMAGES_URL)
  const [fields, setFields] = useState(() => ({
    title: record?.title ?? '',
    date: record?.date ?? '',
    category: record?.category ?? 'rides',
    shortText: record?.shortText ?? '',
    fullText: record?.fullText ?? '',
    imageId: record?.imageId?.toString() ?? '',
  }))

  // Записывает введённое значение в состояние формы.
  function updateField(event) {
    const { name, value } = event.target
    setFields((current) => ({ ...current, [name]: value }))
  }

  // Передаёт значения формы обработчику сохранения без перезагрузки страницы.
  function submit(event) {
    event.preventDefault()
    onSubmit({ ...fields, imageId: fields.imageId === '' ? null : Number(fields.imageId) })
  }

  return (
    <form className="editor-form" aria-labelledby="editor-form-title" onSubmit={submit}>
      <h2 id="editor-form-title">{record ? 'Редактирование новости' : 'Новая новость'}</h2>
      <fieldset disabled={busy}>
        <label>
          Заголовок
          <input name="title" value={fields.title} onChange={updateField} required maxLength={160} autoFocus />
        </label>
        <div className="editor-form-row">
          <label>
            Дата
            <input type="date" name="date" value={fields.date} onChange={updateField} required />
          </label>
          <label>
            Категория
            <select name="category" value={fields.category} onChange={updateField} required>
              {Object.entries(NEWS_CATEGORIES).map(([value, title]) => (
                <option key={value} value={value}>{title}</option>
              ))}
            </select>
          </label>
        </div>
        <label>
          Иллюстрация
          <select name="imageId" value={fields.imageId} onChange={updateField} disabled={!images.data}>
            <option value="">Без иллюстрации</option>
            {images.data?.map(({ id, altText }) => <option key={id} value={id}>{altText}</option>)}
          </select>
        </label>
        <LoadStatus resource={images} pendingText="Загружаем иллюстрации…" />
        <label>
          Краткий текст
          <textarea name="shortText" rows={3} value={fields.shortText} onChange={updateField} required maxLength={500} />
        </label>
        <label>
          Полный текст
          <textarea name="fullText" rows={6} value={fields.fullText} onChange={updateField} required maxLength={8000} />
        </label>
        <div className="editor-actions">
          <button className="button button-green" type="submit">{busy ? 'Сохраняем…' : 'Сохранить'}</button>
          <button className="button button-secondary" type="button" onClick={onCancel}>Отмена</button>
        </div>
      </fieldset>
    </form>
  )
}

export default function NewsEditor() {
  const news = useNews()
  const [editor, setEditor] = useState(null)
  const [confirmId, setConfirmId] = useState(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  function startEditing(record) {
    setMessage('')
    setError('')
    setEditor({ record })
  }

  // Сохраняет форму через API и показывает результат операции.
  async function save(fields) {
    if (busy) return
    setBusy(true)
    setMessage('')
    setError('')
    try {
      await saveNews(fields, editor.record?.id)
      setMessage(editor.record ? 'Изменения сохранены.' : 'Новость добавлена.')
      setEditor(null)
    } catch (failure) {
      setError(newsError(failure))
    } finally {
      setBusy(false)
    }
  }

  // Отправляет подтверждённое удаление и обновляет список после ответа сервера.
  async function remove(id) {
    if (busy) return
    setBusy(true)
    setMessage('')
    setError('')
    try {
      await deleteNews(id)
      setConfirmId(null)
      setMessage('Новость удалена.')
    } catch (failure) {
      setError(newsError(failure))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="editor-layout">
      <Link className="text-link back-link" to="/news">К списку новостей</Link>
      <header className="page-heading page-tools">
        <h1>Редактор новостей</h1>
        <button className="button button-green" type="button" onClick={() => startEditing(null)}
          disabled={!news.data || !!editor || confirmId !== null || busy}>
          Добавить новость
        </button>
      </header>

      {message && <p className="editor-message" role="status">{message}</p>}
      {editor && (
        <NewsEditorForm record={editor.record} busy={busy} onSubmit={save} onCancel={() => {
          setEditor(null)
          setError('')
        }} />
      )}
      {error && <p className="editor-message status-error" role="alert">{error}</p>}

      <section aria-labelledby="saved-news-title">
        <h2 id="saved-news-title">Публикации</h2>
        <LoadStatus resource={news} pendingText="Загружаем новости…" onRetry={loadNews} />
        {news.data?.length === 0 && <p className="status">Публикаций пока нет.</p>}
        {news.data?.length > 0 && (
          <ul className="editor-list">
            {news.data.map((item) => (
              <li className="editor-record" key={item.id}>
                <div className="editor-record-row">
                  <div className="editor-record-info">
                    <div className="meta">
                      <time dateTime={item.date}>{formatDate(item.date)}</time>
                      <span>{NEWS_CATEGORIES[item.category]}</span>
                    </div>
                    <Link className="text-link" to={'/news/' + item.id}>{item.title}</Link>
                  </div>
                  {confirmId !== item.id && (
                    <div className="editor-actions">
                      <button className="button button-secondary" type="button" onClick={() => startEditing(item)}
                        disabled={!!editor || confirmId !== null || busy}>Изменить</button>
                      <button className="button button-danger" type="button" disabled={!!editor || confirmId !== null || busy}
                        onClick={() => {
                          setConfirmId(item.id)
                          setError('')
                          setMessage('')
                        }}>
                        Удалить
                      </button>
                    </div>
                  )}
                </div>
                {confirmId === item.id && (
                  <div className="editor-confirm" role="group" aria-label="Подтверждение удаления">
                    <p>Удалить эту публикацию из списка и базы данных?</p>
                    <div className="editor-actions">
                      <button className="button button-danger" type="button" disabled={busy}
                        onClick={() => remove(item.id)}>{busy ? 'Удаляем…' : 'Да, удалить'}</button>
                      <button className="button button-secondary" type="button" disabled={busy} onClick={() => {
                        setConfirmId(null)
                        setError('')
                      }}>Отмена</button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
