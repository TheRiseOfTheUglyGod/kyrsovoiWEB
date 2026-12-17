import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import axios from 'axios'
import store from '../../app/store.js'
import { NEWS_URL } from '../../config.js'
import { selectNewsState, setLoading, setNews, setNewsError } from './newsSlice.js'

// Читает текущий статус прямо перед запросом, чтобы одновременные вызовы не дублировались.
export function loadNews(dispatch, retry = false) {
  const { status } = selectNewsState(store.getState())
  if (status !== 'idle' && !(retry && status === 'error')) return
  dispatch(setLoading())
  axios.get(NEWS_URL)
    .then(({ data }) => dispatch(setNews(data)))
    .catch((error) => dispatch(setNewsError(error.response?.data?.error || 'Не удалось загрузить новости.')))
}

// Загружает новости при первом открытии страницы со списком.
export default function useNewsLoad() {
  const dispatch = useDispatch()
  const news = useSelector(selectNewsState)
  useEffect(() => {
    if (news.status === 'idle') loadNews(dispatch)
  }, [news.status, dispatch])
  return news
}
