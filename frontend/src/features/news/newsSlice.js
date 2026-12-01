const initialState = { items: [], status: 'loading', error: null }

// Сохраняет список новостей.
export const setNews = (items) => ({ type: 'news/setItems', payload: items })

// Сохраняет сообщение об ошибке загрузки.
export const setNewsError = (error) => ({ type: 'news/setError', payload: error })

export default function newsReducer(state = initialState, action) {
  switch (action.type) {
    case 'news/setItems':
      return { items: action.payload, status: 'ready', error: null }
    case 'news/setError':
      return { ...state, status: 'error', error: action.payload }
    default:
      return state
  }
}

// Возвращают весь срез или запись по идентификатору.
export const selectNewsState = (state) => state.news
export const selectNewsById = (id) => (state) =>
  state.news.items.find((item) => String(item.id) === String(id))
