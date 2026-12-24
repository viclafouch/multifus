export const ignore = () => {}

export const forget = (promise: Promise<unknown>) => {
  void Promise.allSettled([promise])
}

export const errorMessage = (error: unknown) => {
  const hasMessage =
    typeof error === 'object' && error !== null && 'message' in error

  return hasMessage ? String(error.message) : String(error)
}
