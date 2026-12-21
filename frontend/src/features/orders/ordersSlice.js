import { createSlice } from '@reduxjs/toolkit'

const initialState = { items: [], status: 'idle', error: null }
const slice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    setOrdersLoading(state) {
      state.status = 'loading'
      state.error = null
    },
    setOrders(state, action) {
      state.items = action.payload
      state.status = 'ready'
      state.error = null
    },
    setOrdersError(state, action) {
      state.status = 'error'
      state.error = action.payload
    },
  },
})

export const { setOrders, setOrdersLoading, setOrdersError } = slice.actions
export const selectOrdersState = state => state.orders

export default slice.reducer
