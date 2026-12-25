import { useEffect, useState } from 'react'
import { api, ApiError, ApiUnreachableError } from '../lib/api'
import { noDeadlineText, programs as staticPrograms } from '../data/programs'

// Turns what the API sends into the shape the program components already use.
export const fromApi = (p) => ({
  id: p.id,
  slug: p.slug,
  title: p.title,
  summary: p.summary,
  description: p.description.split(/\n\s*\n/).map((t) => t.trim()).filter(Boolean),
  deadline: p.deadline || noDeadlineText,
  status: p.status,
  image: p.image ? { ...p.image, position: '50% 30%' } : undefined,
  sample: false,
  hasForm: Boolean(p.hasForm),
  form: p.form ?? null,
})

// The Home page asks for programs twice (hero notice and cards): share one request.
let shared = null
const loadAll = () => {
  if (shared && Date.now() - shared.at < 30000) return shared.promise
  const promise = api.get('/api/programs').then((data) => data.programs.map(fromApi))
  shared = { at: Date.now(), promise }
  promise.catch(() => { shared = null })
  return promise
}

// status: 'loading' | 'ready' | 'offline' | 'error'
// 'offline' means the API cannot be reached at all (for example the static preview), so the built-in
// sample programs are used. If the API answers, its list is shown even when it is empty.
export function usePrograms() {
  const [state, setState] = useState({ status: 'loading', programs: [] })
  useEffect(() => {
    let live = true
    loadAll()
      .then((programs) => live && setState({ status: 'ready', programs }))
      .catch((err) => {
        if (!live) return
        if (err instanceof ApiUnreachableError) setState({ status: 'offline', programs: staticPrograms })
        else setState({ status: 'error', programs: [] })
      })
    return () => { live = false }
  }, [])
  return state
}

// status: 'loading' | 'ready' | 'offline' | 'notfound' | 'error'
export function useProgram(slug) {
  const [result, setResult] = useState({ slug: null, status: 'loading', program: null })
  useEffect(() => {
    let live = true
    const done = (status, program = null) => live && setResult({ slug, status, program })
    api
      .get(`/api/programs/${encodeURIComponent(slug)}`)
      .then((data) => done('ready', fromApi(data.program)))
      .catch((err) => {
        if (err instanceof ApiUnreachableError) {
          const program = staticPrograms.find((p) => p.slug === slug) ?? null
          done(program ? 'offline' : 'notfound', program)
        } else if (err instanceof ApiError && err.status === 404) done('notfound')
        else done('error')
      })
    return () => { live = false }
  }, [slug])
  // A result for another slug is stale: show "loading" until the new one arrives.
  return result.slug === slug ? result : { status: 'loading', program: null }
}
