// Выводит состояние загрузки и сообщение об ошибке.
export default function LoadStatus({ resource, pendingText = 'Загружаем данные…', onRetry }) {
  if (resource.status === 'loading') return <p className="status" role="status">{pendingText}</p>
  if (resource.error) return (
    <div className="status status-error">
      <p role="alert">{resource.error}</p>
      {onRetry && <button type="button" className="button button-secondary" onClick={onRetry}>Повторить</button>}
    </div>
  )
  return null
}
