import { Link, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext.jsx'
import { ReadingListProvider } from './context/ReadingListContext.jsx'
import Navbar from './components/Navbar.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import HomePage from './pages/HomePage.jsx'
import BookDetail from './pages/BookDetail.jsx'
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import ReadingListPage from './pages/ReadingListPage.jsx'
import SpaceBookingPage from './pages/SpaceBookingPage.jsx'

function App() {
  return (
    <AuthProvider>
      <ReadingListProvider>
        <div className="min-h-screen bg-stone-50 text-stone-900">
          <Navbar />

          <main className="mx-auto max-w-6xl px-4 py-8">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/books/:id" element={<BookDetail />} />
              <Route path="/reading-list" element={<ReadingListPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route
                path="/book-space"
                element={
                  <ProtectedRoute>
                    <SpaceBookingPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="*"
                element={
                  <p>
                    Page not found.{' '}
                    <Link to="/" className="text-emerald-700 underline">
                      Back to the catalog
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
