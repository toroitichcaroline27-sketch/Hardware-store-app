import { Link, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext.jsx'
import { ReadingListProvider } from './context/ReadingListContext.jsx'
import Navbar from './components/Navbar.jsx'
import HomePage from './pages/HomePage.jsx'
import ProductDetail from './pages/ProductDetail.jsx'
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import ReadingListPage from './pages/ReadingListPage.jsx'

function App() {
  return (
    <AuthProvider>
      <ReadingListProvider>
        <div className="min-h-screen bg-stone-50 text-stone-900">
          <Navbar />

          <main className="mx-auto max-w-6xl px-4 py-8">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/products/:id" element={<ProductDetail />} />
              <Route path="/shopping-list" element={<ReadingListPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route
                path="*"
                element={
                  <p>
                    Page not found.{' '}
                    <Link to="/" className="text-emerald-700 underline">
                      Back to the products
                    </Link>
                  </p>
                }
              />
            </Routes>
          </main>
        </div>
      </ReadingListProvider>
    </AuthProvider>
  )
}

export default App