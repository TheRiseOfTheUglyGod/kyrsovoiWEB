import { useEffect, useState } from 'react'
import axios from 'axios'

const pending = { data: null, error: null, loading: true }

// Загружает JSON при смене адреса и отменяет запрос при уходе со страницы.
export default function useApiResource(url) {
  const [result, setResult] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    axios.get(url, { signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) {
          setResult({ url, data, error: null, loading: false })
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          const message = error.response?.data?.error || 'Не удалось загрузить данные. Обновите страницу.'
          setResult({ url, data: null, error: message, loading: false })
        }
      })

    return () => controller.abort()
  }, [url])

  return result?.url === url ? result : pending
}
