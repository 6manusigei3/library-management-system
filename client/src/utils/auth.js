export const AUTH_TOKEN_KEY = 'myoasis-access-token';

export function getAuthToken() {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    return window.localStorage.getItem(AUTH_TOKEN_KEY);
  } catch (error) {
    console.error('Unable to read the authentication token.', error);
    return null;
  }
}

export function storeAuthToken(token) {
  try {
    window.localStorage.setItem(AUTH_TOKEN_KEY, token);
    return true;
  } catch (error) {
    console.error('Unable to save the authentication token.', error);
    return false;
  }
}
