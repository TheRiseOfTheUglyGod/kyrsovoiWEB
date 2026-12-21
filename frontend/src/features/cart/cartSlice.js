import { createSlice } from '@reduxjs/toolkit'

const initialState = { items: [], total: 0, status: 'idle', error: null }
const slice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    setCartLoading(state) {
      state.status = 'loading'
      state.error = null
    },
    setCart(state, action) {
      state.items = action.payload.items
      state.total = action.payload.total
      state.status = 'ready'
      state.error = null
    },
    setCartError(state, action) {
      state.status = 'error'
      state.error = action.payload
    },
    clearCart: () => ({ ...initialState, status: 'ready' }),
  },
})

export const { setCart, setCartLoading, setCartError, clearCart } = slice.actions
export const selectCartState = state => state.cart
export const selectCartCount = state => state.cart.items.reduce((sum, item) => sum + item.quantity, 0)
export default slice.reducer
