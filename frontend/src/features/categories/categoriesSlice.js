import { createSlice } from '@reduxjs/toolkit'

const categoriesSlice = createSlice({
  name: 'categories',
  initialState: { items: [], status: 'loading', error: null },
  reducers: {
    // Сохраняет список категорий.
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

export const { setItems: setCategories, setError: setCategoriesError } = categoriesSlice.actions

// Возвращают весь срез или запись по идентификатору.
export const selectCategoriesState = (state) => state.categories
export const selectCategoryById = (id) => (state) =>
  state.categories.items.find((item) => String(item.id) === String(id))

export default categoriesSlice.reducer
