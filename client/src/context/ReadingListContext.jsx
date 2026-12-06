import { createContext, useContext, useEffect, useReducer } from 'react'

const STORAGE_KEY = 'hardware.shoppingList'

const ReadingListContext = createContext(null)

// A reducer is (currentState, action) => newState. Every way the reading
// list is allowed to change is listed here, in one place.
function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK':
      // Ignore a book that is already on the list.
      if (state.some((b) => b.id === action.payload.id)) return state
      return [...state, action.payload]
    case 'REMOVE_BOOK':
      return state.filter((b) => b.id !== action.payload)
    case 'CLEAR_LIST':
      return []
    default:
      return state
  }
}

// Restore the saved list when the app starts (runs once).
function loadSavedList() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return [] // corrupted or blocked storage: start with an empty list
  }
}

// eslint-disable-next-line react-refresh/only-export-components
export function ReadingListProvider({ children }) {
  const [readingList, dispatch] = useReducer(readingListReducer, [], loadSavedList)

  // Save the list to localStorage every time it changes, so it survives a refresh.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(readingList))
    } catch {
      // storage full or unavailable: the list still works until the page closes
    }
  }, [readingList])

  return (
    <ReadingListContext.Provider value={{ readingList, dispatch }}>
      {children}
    </ReadingListContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useReadingList() {
  const ctx = useContext(ReadingListContext)
  if (!ctx) {
    throw new Error('useReadingList must be used inside <ReadingListProvider>')
  }
  return ctx
}
