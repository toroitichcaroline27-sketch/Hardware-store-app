import { Link } from 'react-router-dom'
import { useReadingList } from '../context/ReadingListContext.jsx'

export const kes = (n) => `KES ${Number(n).toLocaleString()}`

export function StockBadge({ stock }) {
  if (stock <= 0) {
    return (
      <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-800">
        Out of stock
      </span>
    )
  }
  if (stock <= 10) {
    return (
      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
        Low stock ({stock} left)
      </span>
    )
  }
  return (
    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800">
      In stock
    </span>
  )
}

export function AddToListButton({ product }) {
  const { readingList, dispatch } = useReadingList()
  const inList = readingList.some((p) => p.id === product.id)

  return (
    <button
      disabled={inList || product.stock <= 0}
      onClick={() =>
        dispatch({
          type: 'ADD_BOOK',
          payload: {
            id: product.id,
            name: product.name,
            price: product.price,
            unit: product.unit,
          },
        })
      }
      className="rounded-lg bg-emerald-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {inList ? 'In shopping list' : 'Add to shopping list'}
    </button>
  )
}

function ProductCard({ product }) {
  return (
    <div className="flex flex-col rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
      <span className="w-fit rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800">
        {product.category?.name}
      </span>
      <Link
        to={`/products/${product.id}`}
        className="mt-3 text-lg font-semibold hover:underline"
      >
        {product.name}
      </Link>
      <p className="mt-1 text-xl font-bold text-stone-900">
        {kes(product.price)}
        <span className="ml-1 text-sm font-normal text-stone-500">
          per {product.unit}
        </span>
      </p>
      <div className="mt-2">
        <StockBadge stock={product.stock} />
      </div>
      <div className="mt-auto pt-4">
        <AddToListButton product={product} />
      </div>
    </div>
  )
}

export default ProductCard