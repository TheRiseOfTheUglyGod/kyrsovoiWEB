import { createSlice } from '@reduxjs/toolkit'

const routesSlice = createSlice({
  name: 'routes',
  initialState: { items: [], status: 'loading', error: null },
  reducers: {
    // Сохраняет список маршрутов.
    setItems(state, action) {
      state.items = action.payload
      state.status = 'ready'
      state.error = null
    },
    // Сохраняет сообщение об ошибке загрузки.
    setError(state, action) {
      state.status = 'error'
      state.error = action.payload
    },
  },
})

export const { setItems: setRoutes, setError: setRoutesError } = routesSlice.actions

// Возвращают весь срез или запись по идентификатору.
export const selectRoutesState = (state) => state.routes
export const selectRoutesById = (id) => (state) =>
  state.routes.items.find((item) => String(item.id) === String(id))

export default routesSlice.reducer
