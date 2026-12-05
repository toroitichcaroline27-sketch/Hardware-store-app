import { Link } from 'react-router-dom'
import { useReadingList } from '../context/ReadingListContext.jsx'

function ReadingListPage() {
  const { readingList, dispatch } = useReadingList()

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">My reading list</h1>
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
          <p className="text-lg font-medium">Your reading list is empty</p>
          <p className="mt-1">
            Open a book in the{' '}
            <Link to="/" className="text-emerald-700 underline">
              catalog
            </Link>{' '}
            and choose &ldquo;Add to reading list&rdquo;.
          </p>
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {readingList.map((book) => (
            <li
              key={book.id}
              className="flex items-center justify-between gap-4 rounded-xl border border-stone-200 bg-white p-4"
            >
              <div>
                <Link
                  to={`/books/${book.id}`}
                  className="font-semibold hover:underline"
                >
                  {book.title}
                </Link>
                <p className="text-sm text-stone-600">by {book.author}</p>
              </div>
              <button
                onClick={() => dispatch({ type: 'REMOVE_BOOK', payload: book.id })}
                className="rounded-lg border border-red-200 px-3 py-1 text-sm text-red-700 hover:bg-red-50"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default ReadingListPage
