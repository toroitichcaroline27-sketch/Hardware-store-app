import { useEffect, useState } from 'react'
import { apiFetch } from '../utils/apiFetch.js'
import ProductCard from '../components/ProductCard.jsx'

function HomePage() {
  const [categories, setCategories] = useState([])
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [category, setCategory] = useState('')
  const [page, setPage] = useState(1)
  const [result, setResult] = useState({ data: [], meta: { total: 0, totalPages: 1 } })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    apiFetch('/categories')
      .then(setCategories)
      .catch(() => {})
  }, [])

  // Wait 300ms after typing stops before searching.
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search)
      setPage(1)
    }, 300)
    return () => clearTimeout(timer)
  }, [search])

  useEffect(() => {
    setLoading(true)
    setError(null)
    const params = new URLSearchParams({ page, limit: 12 })
    if (debouncedSearch) params.set('search', debouncedSearch)
    if (category) params.set('category', category)

    apiFetch(`/products?${params}`)
      .then(setResult)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [debouncedSearch, category, page])

  const { data, meta } = result

  return (
    <div>
      <h1 className="text-4xl font-bold">Browse our products</h1>
      <p className="mt-1 text-stone-600">
        Search by name, or filter by category.
      </p>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products, e.g. cement, jembe..."
          className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3"
        />
        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value)
            setPage(1)
          }}
          className="rounded-xl border border-stone-300 bg-white px-4 py-3 sm:w-64"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <p role="alert" className="mt-6 rounded-lg bg-red-50 p-3 text-red-800">
          {error}
        </p>
      )}

      <p className="mt-6 text-stone-600">
        {loading ? 'Loading...' : `${meta.total} products found`}
      </p>

      {!loading && data.length === 0 && !error && (
        <p className="mt-4 rounded-xl border border-stone-200 bg-white p-6 text-center text-stone-600">
          No products match your search.
        </p>
      )}

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>

      {meta.totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-3">
          <button
            onClick={() => setPage((p) => p - 1)}
            disabled={page <= 1}
            className="rounded-lg border border-stone-300 bg-white px-4 py-2 disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-sm text-stone-600">
            Page {page} of {meta.totalPages}
          </span>
          <button
            onClick={() => setPage((p) => p + 1)}
            disabled={page >= meta.totalPages}
            className="rounded-lg border border-stone-300 bg-white px-4 py-2 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  )
}

export default HomePage