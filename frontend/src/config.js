function requireEnv(name) {
  const value = import.meta.env[name]
  if (!value || !String(value).trim()) {
    throw new Error(`Missing required environment variable: ${name}`)
  }
  return String(value).trim()
}

export const API_BASE_URL = requireEnv('VITE_API_BASE_URL')
export const API_PLAN_ENDPOINT = requireEnv('VITE_API_PLAN_ENDPOINT')
export const APP_TITLE = import.meta.env.VITE_APP_TITLE || ''
export const APP_SUBTITLE = import.meta.env.VITE_APP_SUBTITLE || ''
export const SAMPLE_QUERIES = (import.meta.env.VITE_SAMPLE_QUERIES || '')
  .split('|')
  .map((item) => item.trim())
  .filter(Boolean)
