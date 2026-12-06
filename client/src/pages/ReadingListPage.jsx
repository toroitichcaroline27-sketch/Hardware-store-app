import { Link } from 'react-router-dom'
import { useReadingList } from '../context/ReadingListContext.jsx'
import { kes } from '../components/ProductCard.jsx'

function ReadingListPage() {
  const { readingList, dispatch } = useReadingList()
  const total = readingList.reduce((sum, p) => sum + Number(p.price), 0)

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">My shopping list</h1>
        {readingList.length > 0 && (
          <button
            onClick={() => dispatch({ type: 'CLEAR_LIST' })}
            className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm hover:bg-stone-100"
          >
            Clear list
          </button>
        )}
      </div>

      {readingList.length === 0 ? (
        <div className="mt-8 rounded-xl border border-stone-200 bg-white p-8 text-center text-stone-600">
          <p className="text-lg font-medium">Your shopping list is empty</p>
          <p className="mt-1">
            Browse the{' '}
            <Link to="/" className="text-emerald-700 underline">
              catalog
            </Link>{' '}
            and choose &ldquo;Add to shopping list&rdquo;.
          </p>
        </div>
      ) : (
        <>
          <ul className="mt-6 space-y-3">
            {readingList.map((p) => (
              <li
                key={p.id}
                className="flex items-center justify-between gap-4 rounded-xl border border-stone-200 bg-white p-4"
              >
                <div>
                  <Link
                    to={`/products/${p.id}`}
                    className="font-semibold hover:underline"
                  >
                    {p.name}
                  </Link>
                  <p className="text-sm text-stone-600">
                    {kes(p.price)} per {p.unit}
                  </p>
                </div>
                <button
                  onClick={() => dispatch({ type: 'REMOVE_BOOK', payload: p.id })}
                  className="rounded-lg border border-red-200 px-3 py-1 text-sm text-red-700 hover:bg-red-50"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900">
            <p className="text-lg font-semibold">
              Estimated total: {kes(total)}
            </p>
            <p className="mt-1 text-sm">
              Show this list at the shop counter. Online ordering is planned
              for a later version.
            </p>
          </div>
        </>
      )}
    </div>
  )
}

export default ReadingListPage