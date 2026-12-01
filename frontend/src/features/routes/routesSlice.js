const initialState = { items: [], status: 'loading', error: null }

// Сохраняет список маршрутов.
export const setRoutes = (items) => ({ type: 'routes/setItems', payload: items })

// Сохраняет сообщение об ошибке загрузки.
export const setRoutesError = (error) => ({ type: 'routes/setError', payload: error })

export default function routesReducer(state = initialState, action) {
  switch (action.type) {
    case 'routes/setItems':
      return { items: action.payload, status: 'ready', error: null }
    case 'routes/setError':
      return { ...state, status: 'error', error: action.payload }
    default:
      return state
  }
}

// Возвращают весь срез или запись по идентификатору.
export const selectRoutesState = (state) => state.routes
export const selectRoutesById = (id) => (state) =>
  state.routes.items.find((item) => String(item.id) === String(id))
