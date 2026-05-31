/** Pull a readable message from Firebase / unknown errors. */
export function firebaseErrorMessage(err: unknown, fallback = 'Something went wrong'): string {
  if (!err) return fallback;
  if (typeof err === 'string') return err;
  const message = (err as { message?: string })?.message;
  return message?.trim() || fallback;
}
