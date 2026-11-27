// Central place for values that should never be hardcoded in components.
export const APP_CONFIG = {
apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000/api/v1',
  // OpenFreeMap (free, no key). Options: liberty (default), bright, positron, dark.
  // Override with VITE_MAP_STYLE in frontend/.env.
  mapStyleUrl: import.meta.env.VITE_MAP_STYLE ?? 'https://tiles.openfreemap.org/styles/liberty',
};
