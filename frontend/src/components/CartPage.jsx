import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { CART_URL, ORDERS_URL } from '../config.js'
import { selectCartState, setCart, clearCart } from '../features/cart/cartSlice.js'
import { selectUser } from '../features/auth/authSlice.js'
import { AccessDenied } from './LoginPage.jsx'
import LoadStatus from './LoadStatus.jsx'
import { money } from '../utils.js'

export default function CartPage() {
  const dispatch = useDispatch()
  const cart = useSelector(selectCartState)
  const user = useSelector(selectUser)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [order, setOrder] = useState(null)
  if (!user) return <AccessDenied message="Войдите, чтобы увидеть корзину" />
  if (cart.status !== 'ready') return <LoadStatus resource={cart} />

  // Сервер возвращает пересчитанные суммы после каждой операции.
  async function change(productId, quantity) {
    setError('')
    setBusy(true)
    try {
      if (!productId) {
        const { data } = await axios.post(ORDERS_URL, {})
        setOrder(data.id)
        dispatch(clearCart())
      } else {
        const { data } = quantity
          ? await axios.put(CART_URL, { productId, quantity })
          : await axios.delete(CART_URL, { params: { productId } })
        dispatch(setCart(data))
      }
    } catch (e) {
      setError(e.response?.data?.error || 'Не удалось обновить корзину')
    } finally { setBusy(false) }
  }
  return <>
    <header className="page-heading"><h1>Корзина</h1></header>
    {error && <p role="alert">{error}</p>}
    {order && <p role="status">Заказ №{order} оформлен. <Link to="/orders">Мои заказы</Link></p>}
    {!cart.items.length ? <>
      <p>Корзина пуста</p><Link className="button button-green" to="/shop">В магазин</Link>
    </> : <>
      <ul className="editor-list cart-list">
        {cart.items.map(({ productId, title, price, quantity, subtotal }) =>
          <li className="content-card cart-item" key={productId}>
            <div><h2>{title}</h2>{money(price)} за единицу</div>
            <div className="editor-actions">
              <button type="button" aria-label={'Уменьшить количество ' + title} className="button button-secondary"
                disabled={busy || quantity <= 1} onClick={() => change(productId, quantity - 1)}>−</button>
              <strong>{quantity}</strong>
              <button type="button" aria-label={'Увеличить количество ' + title} className="button button-secondary"
                disabled={busy || quantity >= 99} onClick={() => change(productId, quantity + 1)}>+</button>
            </div>
            <strong>{money(subtotal)}</strong>
            <button type="button" className="button button-danger" disabled={busy}
              onClick={() => { if (window.confirm('Удалить из корзины «' + title + '»?')) change(productId) }}>Удалить</button>
          </li>)}
      </ul>
      <div className="cart-total">
        <strong>Итого {money(cart.total)}</strong>
        <button type="button" className="button button-green" disabled={busy} onClick={() => change()}>Оформить заказ</button>
      </div>
      <p className="meta">Учебный заказ без списания денег.</p>
    </>}
  </>
}
