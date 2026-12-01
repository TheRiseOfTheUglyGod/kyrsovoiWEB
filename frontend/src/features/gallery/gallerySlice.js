import { createSlice } from '@reduxjs/toolkit'

const gallerySlice = createSlice({
  name: 'gallery',
  initialState: { items: [], status: 'loading', error: null },
  reducers: {
    // Сохраняет список фотографий.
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

export const { setItems: setGallery, setError: setGalleryError } = gallerySlice.actions

// Возвращают весь срез или запись по идентификатору.
export const selectGalleryState = (state) => state.gallery
export const selectGalleryById = (id) => (state) =>
  state.gallery.items.find((item) => String(item.id) === String(id))

export default gallerySlice.reducer
