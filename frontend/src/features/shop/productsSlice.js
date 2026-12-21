import { createSlice } from '@reduxjs/toolkit'

const initialState = { items: [], status: 'idle', error: null }
const slice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setProductsLoading(state) {
      state.status = 'loading'
      state.error = null
    },
    setProducts(state, action) {
      state.items = action.payload
      state.status = 'ready'
      state.error = null
    },
    setProductsError(state, action) {
      state.status = 'error'
      state.error = action.payload
    },
  },
})

export const { setProducts, setProductsLoading, setProductsError } = slice.actions
export const selectProductsState = state => state.products

export default slice.reducer
