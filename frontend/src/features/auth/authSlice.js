import { createSlice } from '@reduxjs/toolkit'

const initialState = { user: null, status: 'idle', error: null }
const slice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuthLoading(state) {
      state.status = 'loading'
      state.error = null
    },
    setUser(state, action) {
      state.user = action.payload
      state.status = 'ready'
      state.error = null
    },
    setAuthError(state, action) {
      state.status = 'error'
      state.error = action.payload
    },
    clearUser: () => ({ ...initialState, status: 'ready' }),
  },
})

export const { setUser, setAuthLoading, setAuthError, clearUser } = slice.actions
export const selectAuthState = state => state.auth
export const selectUser = state => state.auth.user
export default slice.reducer
