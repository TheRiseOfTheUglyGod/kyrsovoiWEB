import { useSyncExternalStore } from 'react'
import axios from 'axios'
import { legacy_createStore as createStore } from '../vendor/redux/redux.mjs'
import { API_URL } from '../config.js'

const initialState = { data: null, loading: true, error: null }

function byNewest(a, b) {
  return b.date.localeCompare(a.date) || b.id - a.id
}

// Применяет действие к списку, оставляя предыдущую версию состояния неизменной.
function newsReducer(state = initialState, action) {
  switch (action.type) {
    case 'news/loading':
      return { ...state, loading: true, error: null }
    case 'news/loaded':
      return { data: action.payload, loading: false, error: null }
    case 'news/loadFailed':
      return { ...state, loading: false, error: action.payload }
    case 'news/saved': {
      const saved = action.payload
      const others = (state.data ?? []).filter((item) => item.id !== saved.id)
      return { ...state, data: [...others, saved].sort(byNewest) }
    }
    case 'news/deleted':
      return { ...state, data: (state.data ?? []).filter((item) => item.id !== action.payload) }
    default:
      return state
  }
}

const newsStore = createStore(newsReducer)
let inFlightLoad = null

// Подписывает React-компонент на изменения магазина Redux.
export function useNews() {
  return useSyncExternalStore(newsStore.subscribe, newsStore.getState)
}

// Загружает список один раз и передаёт данные или ошибку в Redux.
export function loadNews() {
  if (inFlightLoad) return inFlightLoad
  if (newsStore.getState().data !== null) return Promise.resolve()

  newsStore.dispatch({ type: 'news/loading' })
  inFlightLoad = axios.get(API_URL)
    .then(({ data }) => {
      if (!Array.isArray(data)) throw new Error('Ожидался список новостей')
      newsStore.dispatch({ type: 'news/loaded', payload: data })
    })
    .catch((error) => {
      newsStore.dispatch({ type: 'news/loadFailed', payload: newsError(error) })
    })
    .finally(() => { inFlightLoad = null })

  return inFlightLoad
}

// Передаёт поля формы в SQLite через PHP API и обновляет Redux после ответа.
export async function saveNews(fields, id = null) {
  const response = id === null
    ? await axios.post(API_URL, fields)
    : await axios.put(API_URL + '?id=' + id, fields)

  newsStore.dispatch({ type: 'news/saved', payload: response.data })
  return response.data
}

// Удаляет запись по id в БД, затем убирает её из списка Redux.
export async function deleteNews(id) {
  const { data } = await axios.delete(API_URL, { params: { id } })
  newsStore.dispatch({ type: 'news/deleted', payload: data.id })
}

// Читает сообщение PHP API и возвращает текст для интерфейса.
export function newsError(error) {
  return error.response?.data?.error || 'Не удалось выполнить запрос. Проверьте подключение к стенду.'
}
