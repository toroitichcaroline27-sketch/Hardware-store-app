import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useReadingList } from '../context/ReadingListContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'

const linkClass = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-medium ${
    isActive ? 'bg-emerald-100 text-emerald-800' : 'text-stone-700 hover:bg-stone-100'
  }`

function Navbar() {
  const { readingList } = useReadingList()
  const { token, user, logout } = useAuth()
  const navigate = useNavigate()
  const count = readingList.length

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <header className="border-b border-stone-200 bg-white">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-3">
        <Link to="/" className="mr-4 text-xl font-bold">
          🐘 Ndovu Library
        </Link>

        <NavLink to="/" end className={linkClass}>
          Catalog
        </NavLink>

        <NavLink to="/reading-list" className={linkClass}>
          Reading list
          <span
            className="ml-2 rounded-full bg-emerald-700 px-2 py-0.5 text-xs text-white"
            aria-label={`${count} ${count === 1 ? 'book' : 'books'} in your reading list`}
          >
            {count}
          </span>
        </NavLink>

        <NavLink to="/book-space" className={linkClass}>
          Book a space
        </NavLink>

        <div className="ml-auto flex items-center gap-2">
          {token ? (
            <>
              <span className="text-sm text-stone-600">
                Hi, {user?.name ?? 'reader'}
              </span>
              <button
                onClick={handleLogout}
                className="rounded-lg border border-stone-300 px-3 py-2 text-sm hover:bg-stone-100"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>
                Log in
              </NavLink>
              <NavLink to="/register" className={linkClass}>
                Register
              </NavLink>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}

export default Navbar
