import { createSlice } from '@reduxjs/toolkit'

export const newsSlice = createSlice({
  name: 'news',
  initialState: { items: [], status: 'idle', error: null },
  reducers: {
    // Отмечает начало загрузки.
    setLoading(state) {
      state.status = 'loading'
      state.error = null
    },
    // Сохраняет список новостей.
    setNews(state, action) {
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

export const { setLoading, setNews, setError: setNewsError } = newsSlice.actions

// Возвращают весь срез или запись по идентификатору.
export const selectNewsState = (state) => state.news
export const selectNewsById = (id) => (state) =>
  state.news.items.find((item) => String(item.id) === String(id))

export default newsSlice.reducer
