import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { apiFetch } from '../utils/apiFetch.js'
import { AddToListButton, StockBadge, kes } from '../components/ProductCard.jsx'

function ProductDetail() {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    apiFetch(`/products/${id}`)
      .then(setProduct)
      .catch((err) => setError(err.message))
  }, [id])

  if (error) {
    return (
      <div>
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-800">
          {error}
        </p>
        <Link to="/" className="mt-4 inline-block text-emerald-700 underline">
          Back to the catalog
        </Link>
      </div>
    )
  }
  if (!product) return <p>Loading...</p>

  return (
    <div className="mx-auto max-w-2xl">
      <Link to="/" className="text-emerald-700 underline">
        &larr; Back to the catalog
      </Link>
      <div className="mt-4 rounded-xl border border-stone-200 bg-white p-6">
        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800">
          {product.category?.name}
        </span>
        <h1 className="mt-3 text-3xl font-bold">{product.name}</h1>
        <p className="mt-2 text-2xl font-bold">
          {kes(product.price)}
          <span className="ml-1 text-base font-normal text-stone-500">
            per {product.unit}
          </span>
        </p>
        <div className="mt-3">
          <StockBadge stock={product.stock} />
        </div>
        <p className="mt-3 text-sm text-stone-500">Product code: {product.sku}</p>
        {product.description && (
          <p className="mt-4 text-stone-700">{product.description}</p>
        )}
        <div className="mt-6">
          <AddToListButton product={product} />
        </div>
      </div>
    </div>
  )
}

export default ProductDetail