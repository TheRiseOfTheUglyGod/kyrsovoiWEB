import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import axios from 'axios'
import { CART_URL } from '../config.js'
import { selectUser } from '../features/auth/authSlice.js'
import { selectProductsState } from '../features/shop/productsSlice.js'
import { setCart, selectCartState } from '../features/cart/cartSlice.js'
import LoadStatus from './LoadStatus.jsx'
import { kinds, money } from '../utils.js'

// Для новых позиций без фотографии оставляем пиктограмму раздела.
function ProductArt({ item }) {
  if (item.imagePath) return <img loading="lazy" className="product-art" src={item.imagePath} alt={item.title} />
  return <div className={'product-art ' + item.kind} aria-hidden="true">
    <svg viewBox="0 0 100 70" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      {item.kind === 'rental' && <>
        <circle cx="23" cy="46" r="15"/><circle cx="77" cy="46" r="15"/>
        <path d="M23 46 39 22 49 46H23M49 46 67 22H39L36 16M30 16H42M77 46 63 12H75"/>
      </>}
      {item.kind === 'training' && <>
        <circle cx="50" cy="39" r="24"/><path d="M50 15V7M44 7H56M68 22 74 16M50 39 61 28M50 22V24M33 39H35M65 39H67M50 54V56"/>
      </>}
      {item.kind === 'equipment' && <>
        <path d="M15 39Q18 12 51 12Q82 12 85 39L65 43 48 53H27Z M27 39H65L77 34M34 22Q46 25 48 33M54 19Q65 22 68 29M42 54 54 63 65 44"/>
      </>}
    </svg>
  </div>
}

export default function ShopPage() {
  const products = useSelector(selectProductsState)
  const user = useSelector(selectUser)
  const cart = useSelector(selectCartState)
  const dispatch = useDispatch()
  const [kind, setKind] = useState('')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState({})
  const items = products.items.filter(item => !kind || item.kind === kind)

  useEffect(() => {
    if (!notice.id) return
    const timer = setTimeout(() => setNotice({}), 4000)
    return () => clearTimeout(timer)
  }, [notice])

  async function add(id) {
    setBusy(true)
    try {
      const { data } = await axios.post(CART_URL, { productId: id, quantity: 1 })
      dispatch(setCart(data))
      setNotice({ id })
    } catch (e) {
      setNotice({ id, error: e.response?.data?.error || 'Не удалось добавить товар' })
    } finally { setBusy(false) }
  }
  return <>
    <header className="page-heading"><h1>Магазин</h1></header>
    <div className="catalog-filter">
      {Object.entries({ '': 'Все', ...kinds }).map(([value, name]) =>
        <button key={value} type="button" className="button button-secondary" aria-pressed={kind === value}
          onClick={() => setKind(value)}>{name}</button>)}
    </div>
    <LoadStatus resource={products} />
    {user && notice.id && <div className="shop-notice">
      {notice.error ? <span role="alert">{notice.error}</span> :
        <span role="status">Добавлено · <Link to="/cart">Перейти в корзину</Link></span>}
      <button type="button" aria-label="Закрыть уведомление" onClick={() => setNotice({})}>×</button>
    </div>}
    {products.status === 'ready' && !items.length && <p role="status">В этом разделе пока нет товаров.</p>}
    <div className="tile-grid">
      {items.map(item => <article key={item.id} className="content-card product-card">
        <ProductArt item={item} />
        <div className="meta">{kinds[item.kind]}</div>
        <h2>{item.title}</h2><p>{item.description}</p>
        <div className="product-actions">
          <strong className="price">{money(item.price)}</strong>
          {user ? <button type="button" disabled={busy || cart.status === 'loading'} className="button button-green"
            onClick={() => add(item.id)}>В корзину</button> :
            <Link className="text-link" state={{ from: '/shop' }} to="/login">Войти, чтобы купить</Link>}
        </div>
      </article>)}
    </div>
  </>
}
