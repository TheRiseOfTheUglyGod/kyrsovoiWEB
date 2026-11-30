import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import HomePage from './components/HomePage.jsx'
import NewsList from './components/NewsList.jsx'
import NewsDetail from './components/NewsDetail.jsx'
import SectionPage from './components/SectionPage.jsx'
import NewsEditor from './components/NewsEditor.jsx'

const contentSections = ['about', 'routes', 'gallery', 'contacts']

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="news" element={<NewsList />} />
          <Route path="news/:id" element={<NewsDetail />} />
          <Route path="editor/news" element={<NewsEditor />} />
          {contentSections.map((slug) => (
            <Route key={slug} path={slug} element={<SectionPage key={slug} slug={slug} />} />
          ))}
          <Route path="*" element={
            <section className="page-heading">
              <h1>Страница не найдена</h1>
              <Link className="text-link" to="/">На главную</Link>
            </section>
          } />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
