import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectAuthState } from '../features/auth/authSlice.js'
import LoadStatus from './LoadStatus.jsx'

export function AccessDenied({ message = 'Для входа в админ-панель нужны права администратора' }) {
  const { pathname } = useLocation()
  const { user, status } = useSelector(selectAuthState)
  if (status === 'idle' || status === 'loading') return <p role="status">Проверяем вход…</p>
  return <section className="page-heading">
    <h1>{user ? '403 · Доступ запрещён' : 'Требуется вход'}</h1>
    <p>{message}</p>
    {user ? <Link to="/">На главную</Link> :
      <Link className="button button-green" state={{ from: pathname }} to="/login">Войти</Link>}
  </section>
}

export function AdminOnly({ children }) {
  const auth = useSelector(selectAuthState)
  if (auth.status !== 'ready') return <LoadStatus resource={auth} />
  return auth.user?.role === 'admin' ? children : <AccessDenied />
}

export default function LoginPage({ login }) {
  const auth = useSelector(selectAuthState)
  const { state } = useLocation()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  if (auth.user) return <Navigate replace to={state?.from || '/'} />
  async function submit(event) {
    event.preventDefault()
    const { username, password } = event.currentTarget.elements
    setBusy(true)
    try {
      await login({ login: username.value, password: password.value })
    } catch (e) {
      setError(e.response?.data?.error || 'Сервис входа недоступен')
      setBusy(false)
    }
  }
  return <form className="editor-form login-form" onSubmit={submit}>
    <h1>Вход в клуб</h1>
    <label>Логин<input name="username" autoComplete="username" required /></label>
    <label>Пароль<input name="password" type="password" autoComplete="current-password" required /></label>
    {error && <p className="status-error" role="alert">{error}</p>}
    <div className="editor-actions">
      <button className="button button-green" disabled={busy || auth.status === 'loading'} type="submit">Войти</button>
    </div>
    <p className="status">Демо: admin/admin123, user/user123</p>
  </form>
}
