import { useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { useSelector } from '../app/redux.jsx'
import { selectNewsState } from '../features/news/newsSlice.js'
import { selectCategoriesState } from '../features/categories/categoriesSlice.js'
import { formatDate } from '../utils.js'
import LoadStatus from './LoadStatus.jsx'

// Выводит поля новости и списки вариантов из базы.
function NewsEditorForm({ record, busy, categories, images, onSubmit, onCancel }) {
  const [fields, setFields] = useState(() => ({
    title: record?.title ?? '',
    date: record?.date ?? '',
    categoryId: record?.categoryId?.toString() ?? '',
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
    onSubmit({ ...fields, categoryId: Number(fields.categoryId), imageId: fields.imageId === '' ? null : Number(fields.imageId) })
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
            <select name="categoryId" value={fields.categoryId} onChange={updateField} required>
              <option value="">Выберите категорию</option>
              {categories.map(({ id, name }) => (
                <option key={id} value={id}>{name}</option>
              ))}
            </select>
          </label>
        </div>
        <label>
          Иллюстрация
          <select name="imageId" value={fields.imageId} onChange={updateField} disabled={images.status !== 'ready'}>
            <option value="">Без иллюстрации</option>
            {images.items.map(({ id, altText }) => <option key={id} value={id}>{altText}</option>)}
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

// Выводит редактор и список сохранённых новостей.
export default function NewsEditor({ images, onSave, onDelete }) {
  const { reloadNews } = useOutletContext()
  const news = useSelector(selectNewsState)
  const categories = useSelector(selectCategoriesState)
  const options = categories.items.filter(({ scope }) => scope === 'news' || scope === null)
  const [editor, setEditor] = useState(null)
  const [confirmId, setConfirmId] = useState(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  // Открывает форму новой или существующей новости.
  function startEditing(record) {
    setMessage('')
    setError('')
    setEditor({ record })
  }

  // Закрывает форму и сбрасывает сообщение об ошибке.
  function cancelEditing() {
    setEditor(null)
    setError('')
  }

  // Показывает подтверждение перед удалением.
  function confirmRemoval(id) {
    setConfirmId(id)
    setError('')
    setMessage('')
  }

  // Закрывает подтверждение без удаления.
  function cancelRemoval() {
    setConfirmId(null)
    setError('')
  }

  // Сохраняет форму через API и показывает результат операции.
  async function save(fields) {
    if (busy) return
    setBusy(true)
    setMessage('')
    setError('')
    try {
      await onSave(fields, editor.record?.id)
      setMessage(editor.record ? 'Изменения сохранены.' : 'Новость добавлена.')
      setEditor(null)
    } catch (failure) {
      setError(failure.message)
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
      await onDelete(id)
      setConfirmId(null)
      setMessage('Новость удалена.')
    } catch (failure) {
      setError(failure.message)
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
          disabled={news.status !== 'ready' || categories.status !== 'ready' || !!editor || confirmId !== null || busy}>
          Добавить новость
        </button>
      </header>

      {message && <p className="editor-message" role="status">{message}</p>}
      {editor && (
        <NewsEditorForm record={editor.record} busy={busy} categories={options} images={images}
          onSubmit={save} onCancel={cancelEditing} />
      )}
      {error && <p className="editor-message status-error" role="alert">{error}</p>}

      <section aria-labelledby="saved-news-title">
        <h2 id="saved-news-title">Публикации</h2>
        <LoadStatus resource={news} pendingText="Загружаем новости…" onRetry={reloadNews} />
        {categories.error && <LoadStatus resource={categories} />}
        {news.status === 'ready' && news.items.length === 0 && <p className="status">Публикаций пока нет.</p>}
        {news.items.length > 0 && (
          <ul className="editor-list">
            {news.items.map((item) => (
              <li className="editor-record" key={item.id}>
                <div className="editor-record-row">
                  <div className="editor-record-info">
                    <div className="meta">
                      <time dateTime={item.date}>{formatDate(item.date)}</time>
                      <span>{categories.items.find(({ id }) => id === item.categoryId)?.name}</span>
                    </div>
                    <Link className="text-link" to={'/news/' + item.id}>{item.title}</Link>
                  </div>
                  {confirmId !== item.id && (
                    <div className="editor-actions">
                      <button className="button button-secondary" type="button" onClick={() => startEditing(item)}
                        disabled={categories.status !== 'ready' || !!editor || confirmId !== null || busy}>Изменить</button>
                      <button className="button button-danger" type="button" disabled={!!editor || confirmId !== null || busy}
                        onClick={() => confirmRemoval(item.id)}>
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
                      <button className="button button-secondary" type="button" disabled={busy}
                        onClick={cancelRemoval}>Отмена</button>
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
