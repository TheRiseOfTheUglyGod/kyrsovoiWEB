const initialState = { items: [], status: 'loading', error: null }

// Сохраняет список категорий.
export const setCategories = (items) => ({ type: 'categories/setItems', payload: items })

// Сохраняет сообщение об ошибке загрузки.
export const setCategoriesError = (error) => ({ type: 'categories/setError', payload: error })

export default function categoriesReducer(state = initialState, action) {
  switch (action.type) {
    case 'categories/setItems':
      return { items: action.payload, status: 'ready', error: null }
    case 'categories/setError':
      return { ...state, status: 'error', error: action.payload }
    default:
      return state
  }
}

// Возвращают весь срез или запись по идентификатору.
export const selectCategoriesState = (state) => state.categories
export const selectCategoryById = (id) => (state) =>
  state.categories.items.find((item) => String(item.id) === String(id))
