/**
 * Backend `detail` strings the FastAPI auth layer returns on 401s. These are a
 * contract with the API (see its auth dependency / `firebase-login`); keep them
 * in sync there. Centralized here so the coupling is greppable in one place
 * instead of scattered as magic strings across the HTTP client.
 */
export const AUTH_DETAIL = {
  /** Token simply aged out → force-refresh once and retry the request. */
  tokenExpired: 'Token expired',
  tokenRevoked: 'Token revoked',
  invalidFirebaseToken: 'Invalid Firebase token',
  tokenMissingEmail: 'Token missing email',
  userNotFound: 'User not found',
  notAuthenticated: 'Not authenticated',
} as const

/**
 * 401 details that mean the session is irrecoverable (revoked / invalid /
 * missing) → sign out and route to login, rather than retry.
 */
export const SESSION_INVALID_DETAILS: readonly string[] = [
  AUTH_DETAIL.tokenRevoked,
  AUTH_DETAIL.invalidFirebaseToken,
  AUTH_DETAIL.tokenMissingEmail,
  AUTH_DETAIL.userNotFound,
  AUTH_DETAIL.notAuthenticated,
]
