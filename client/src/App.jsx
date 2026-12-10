import { Route, Routes } from 'react-router'
import Layout from './components/layout/Layout'
import Home from './pages/Home'
import PlaceholderPage from './pages/PlaceholderPage'
import { notFoundTitle, placeholderRoutes } from './data/pages'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        {placeholderRoutes.map(({ path, title }) => (
          <Route key={path} path={path} element={<PlaceholderPage title={title} />} />
        ))}
        <Route path="*" element={<PlaceholderPage title={notFoundTitle} />} />
      </Route>
    </Routes>
  )
}
