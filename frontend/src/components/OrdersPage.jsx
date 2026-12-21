import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import axios from 'axios'
import { ORDERS_URL } from '../config.js'
import { selectUser } from '../features/auth/authSlice.js'
import { selectOrdersState, setOrders, setOrdersLoading, setOrdersError } from '../features/orders/ordersSlice.js'
import { AccessDenied } from './LoginPage.jsx'
import LoadStatus from './LoadStatus.jsx'
import { money } from '../utils.js'

const statuses = { new: 'Новый', processing: 'В работе', done: 'Выполнен', cancelled: 'Отменён' }

export function OrdersAdmin() {
  return <OrdersPage all />
}

export default function OrdersPage({ all = false }) {
  const user = useSelector(selectUser)
  const dispatch = useDispatch()
  const orders = useSelector(selectOrdersState)
  const [revision, setRevision] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user) return
    const controller = new AbortController()
    dispatch(setOrdersLoading())
    axios.get(ORDERS_URL, { signal: controller.signal, params: all ? { all: 1 } : {} })
      .then(({ data }) => dispatch(setOrders(data)))
      .catch(e => {
        if (!controller.signal.aborted) dispatch(setOrdersError(e.response?.data?.error || 'Заказы недоступны'))
      })
    return () => {
      controller.abort()
      dispatch(setOrders([]))
    }
  }, [user, dispatch, all, revision])

  async function update(id, status) {
    if (!status && !window.confirm('Удалить заказ №' + id + ' вместе с позициями?')) return
    setBusy(true)
    setError('')
    try {
      const params = { id }
      if (status) await axios.put(ORDERS_URL, { status }, { params })
      else await axios.delete(ORDERS_URL, { params })
      setRevision(value => value + 1)
    } catch (e) {
      setError(e.response?.data?.error || 'Не удалось изменить заказ')
    } finally { setBusy(false) }
  }
  if (!user) return <AccessDenied message="Войдите, чтобы увидеть свои заказы" />
  return <>
    <header className="page-heading page-tools">
      <h1>{all ? 'Все заказы' : 'Мои заказы'}</h1>
      {!all && user.role === 'admin' && <Link to="/admin?tab=orders">Все заказы</Link>}
    </header>
    <LoadStatus resource={orders} />
    {error && <p role="alert">{error}</p>}
    {orders.status === 'ready' && !orders.items.length && <p role="status">Заказов пока нет. <Link to="/shop">В магазин</Link></p>}
    {orders.status === 'ready' && orders.items.map(order => <article key={order.id} className="content-card order-card">
      <div className="page-tools">
        <h2>Заказ №{order.id} · {money(order.total)}</h2>
        <span className="badge-role">{statuses[order.status]}</span>
      </div>
      <div className="meta">{order.login} {new Date(order.createdAt).toLocaleString('ru-RU')}</div>
      <ul>{order.items.map((item, index) => <li key={index}>
        {item.title} · {item.quantity} × {money(item.price)} = {money(item.subtotal)}
      </li>)}</ul>
      {all && <div className="editor-actions">
        <label>Статус <select className="theme-toggle" value={order.status} disabled={busy}
          onChange={event => update(order.id, event.target.value)}>
          {Object.entries(statuses).map(([code, title]) => <option key={code} value={code}>{title}</option>)}
        </select></label>
        <button type="button" className="button button-danger" disabled={busy} onClick={() => update(order.id)}>Удалить заказ</button>
      </div>}
    </article>)}
  </>
}
