import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext.jsx'
import { getErrorMessage } from '../utils/getErrorMessage.js'

const API = import.meta.env.VITE_API_URL

function RegisterPage() {
  const { login } = useAuth()
  const navigate = useNavigate()

  const [formData, setFormData] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      await axios.post(`${API}/auth/register`, formData)
    } catch (err) {
      setError(getErrorMessage(err))
      setSubmitting(false)
      return
    }

    // The API's register route does not return a token, so log in right away
    // with the same details and store the JWT it returns.
    try {
      const res = await axios.post(`${API}/auth/login`, {
        email: formData.email,
        password: formData.password,
      })
      login(res.data.access_token, res.data.user)
      navigate('/', { replace: true })
    } catch {
      navigate('/login', {
        replace: true,
        state: { message: 'Account created. Please log in.' },
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-3xl font-bold">Create an account</h1>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <label className="block">
          <span className="text-sm font-medium">Name</span>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            autoComplete="name"
            className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2"
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium">Email</span>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
            autoComplete="email"
            className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2"
          />
        </label>

        <div>
          <label htmlFor="password" className="text-sm font-medium">
            Password
          </label>
          <input
            id="password"
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
            minLength={8}
            autoComplete="new-password"
            aria-describedby="password-hint"
            className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2"
          />
          <p id="password-hint" className="text-xs text-stone-500">
            At least 8 characters.
          </p>
        </div>

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-800">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-emerald-700 px-4 py-2 font-medium text-white hover:bg-emerald-800 disabled:opacity-50"
        >
          {submitting ? 'Creating account...' : 'Register'}
        </button>
      </form>

      <p className="mt-4 text-sm text-stone-600">
        Already have an account?{' '}
        <Link to="/login" className="text-emerald-700 underline">
          Log in
        </Link>
      </p>
    </div>
  )
}

export default RegisterPage
