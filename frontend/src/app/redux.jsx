import { createContext, useContext, useSyncExternalStore } from 'react'

const StoreContext = createContext(null)

// Передаёт магазин Redux всем компонентам.
export function Provider({ store, children }) {
  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>
}

// Читает состояние магазина и обновляет компонент при изменении.
export function useSelector(selector) {
  const store = useContext(StoreContext)
  return useSyncExternalStore(store.subscribe, () => selector(store.getState()))
}

// Возвращает функцию отправки действия в магазин.
export function useDispatch() {
  return useContext(StoreContext).dispatch
}
