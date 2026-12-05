import { useState } from 'react'

// A small hardcoded list for now. Next week this comes from the API.
const SPACES = [
  { id: '1', name: 'Room A', seats: 4 },
  { id: '2', name: 'Room B', seats: 6 },
  { id: '3', name: 'Quiet study pod', seats: 1 },
  { id: '4', name: 'Group discussion hall', seats: 12 },
]

const EMPTY_FORM = { spaceId: '', date: '', startTime: '', endTime: '' }

// Today's date as YYYY-MM-DD in the user's own time zone.
function today() {
  const now = new Date()
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10)
}

function SpaceBookingPage() {
  const [form, setForm] = useState(EMPTY_FORM)
  const [error, setError] = useState(null)
  const [request, setRequest] = useState(null) // the request that was prepared

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setError(null)

    if (form.endTime <= form.startTime) {
      setError('The end time must be after the start time.')
      return
    }

    // Next week this is where the form is POSTed to the API.
    setRequest({ ...form, space: SPACES.find((s) => s.id === form.spaceId) })
  }

  const handleReset = () => {
    setForm(EMPTY_FORM)
    setRequest(null)
    setError(null)
  }

  if (request) {
    return (
      <div className="mx-auto max-w-lg rounded-xl border border-emerald-200 bg-emerald-50 p-6">
        <h1 className="text-2xl font-bold text-emerald-900">Booking request ready</h1>
        <dl className="mt-4 space-y-1 text-emerald-900">
          <div><dt className="inline font-medium">Space: </dt><dd className="inline">{request.space.name} ({request.space.seats} seats)</dd></div>
          <div><dt className="inline font-medium">Date: </dt><dd className="inline">{request.date}</dd></div>
          <div><dt className="inline font-medium">Time: </dt><dd className="inline">{request.startTime} to {request.endTime}</dd></div>
        </dl>
        <p className="mt-4 text-sm text-emerald-800">
          This request is not sent to the library yet. Booking with conflict
          checking is added with the backend next week.
        </p>
        <button
          onClick={handleReset}
          className="mt-4 rounded-lg bg-emerald-700 px-4 py-2 text-white hover:bg-emerald-800"
        >
          Make another request
        </button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="text-3xl font-bold">Book a study space</h1>
      <p className="mt-1 text-stone-600">Choose a room, a day and a time.</p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <label className="block">
          <span className="text-sm font-medium">Study space</span>
          <select
            name="spaceId"
            value={form.spaceId}
            onChange={handleChange}
            required
            className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2"
          >
            <option value="">Select a study space</option>
            {SPACES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.seats} {s.seats === 1 ? 'seat' : 'seats'})
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="text-sm font-medium">Date</span>
          <input
            type="date"
            name="date"
            value={form.date}
            onChange={handleChange}
            min={today()}
            required
            className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2"
          />
        </label>

        <div className="grid grid-cols-2 gap-4">
          <label className="block">
            <span className="text-sm font-medium">Start time</span>
            <input
              type="time"
              name="startTime"
              value={form.startTime}
              onChange={handleChange}
              required
              className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium">End time</span>
            <input
              type="time"
              name="endTime"
              value={form.endTime}
              onChange={handleChange}
              required
              className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2"
            />
          </label>
        </div>

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-800">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="w-full rounded-lg bg-emerald-700 px-4 py-2 font-medium text-white hover:bg-emerald-800"
        >
          Request booking
        </button>
      </form>
    </div>
  )
}

export default SpaceBookingPage
