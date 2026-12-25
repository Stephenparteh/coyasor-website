// Small fetch helper: same origin, cookies included, JSON in and out, readable errors.

// The server answered with an error (4xx/5xx). `fields` holds per-field messages when there are any.
export class ApiError extends Error {
  constructor(status, message, fields) {
    super(message)
    this.status = status
    this.fields = fields
  }
}

// The API could not be reached at all (offline, server down, or a static host that has no API).
export class ApiUnreachableError extends Error {}

async function request(method, url, { body, form } = {}) {
  const init = { method, credentials: 'include', headers: { Accept: 'application/json' } }
  if (form) init.body = form
  else if (body !== undefined) {
    init.headers['Content-Type'] = 'application/json'
    init.body = JSON.stringify(body)
  }

  let response
  try {
    response = await fetch(url, init)
  } catch {
    throw new ApiUnreachableError('Could not reach the server.')
  }

  // A static host that rewrites every path to index.html answers /api/* with HTML: treat that as "no API".
  const isJson = (response.headers.get('content-type') || '').includes('application/json')
  if (!isJson) {
    if (response.ok || response.status === 404 || response.status >= 500) throw new ApiUnreachableError('Could not reach the server.')
    throw new ApiError(response.status, 'Something went wrong. Please try again.')
  }

  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new ApiError(response.status, data.error || 'Something went wrong. Please try again.', data.fields)
  return data
}

export const api = {
  get: (url) => request('GET', url),
  post: (url, body) => request('POST', url, { body }),
  put: (url, body) => request('PUT', url, { body }),
  patch: (url, body) => request('PATCH', url, { body }),
  delete: (url) => request('DELETE', url),
  upload: (url, file) => {
    const form = new FormData()
    form.append('file', file)
    return request('POST', url, { form })
  },
}
