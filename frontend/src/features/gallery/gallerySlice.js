const initialState = { items: [], status: 'loading', error: null }

// Сохраняет список фотографий.
export const setGallery = (items) => ({ type: 'gallery/setItems', payload: items })

// Сохраняет сообщение об ошибке загрузки.
export const setGalleryError = (error) => ({ type: 'gallery/setError', payload: error })

export default function galleryReducer(state = initialState, action) {
  switch (action.type) {
    case 'gallery/setItems':
      return { items: action.payload, status: 'ready', error: null }
    case 'gallery/setError':
      return { ...state, status: 'error', error: action.payload }
    default:
      return state
  }
}

// Возвращают весь срез или запись по идентификатору.
export const selectGalleryState = (state) => state.gallery
export const selectGalleryById = (id) => (state) =>
  state.gallery.items.find((item) => String(item.id) === String(id))
