import { API_BASE_URL, API_PLAN_ENDPOINT } from '../config'

/**
 * Sends the user query to the LangGraph travel agent backend.
 *
 * @param {string} userQuery
 * @param {string | null} threadId
 * @returns {Promise<object>}
 */
export async function runTravelAgent(userQuery, threadId = null) {
  const payload = { user_query: userQuery }
  if (threadId) {
    payload.thread_id = threadId
  }

  const response = await fetch(`${API_BASE_URL}${API_PLAN_ENDPOINT}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    let detail = `${response.status} ${response.statusText}`
    try {
      const errBody = await response.json()
      if (errBody?.detail) {
        detail = errBody.detail
      }
    } catch {
      // keep status text if response is not JSON
    }
    throw new Error(`API error: ${detail}`)
  }

  return await response.json()
}
