// NestJS validation errors arrive as { message: ["email must be an email", ...] },
// other errors as { message: "Email already registered" }. This turns either
// shape (or a network failure) into one readable sentence.
export function getErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  const message = err?.response?.data?.message
  if (Array.isArray(message)) return message.join('. ')
  if (typeof message === 'string') return message
  if (!err?.response) return 'Cannot reach the server. Check that the API is running.'
  return fallback
}
