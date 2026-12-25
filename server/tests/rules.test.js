import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { acceptsApplications, isClosedForApplicants, todayInMonrovia } from '../src/lib/programRules.js'

describe('closed-for-applicants rule', () => {
  const at = (iso) => new Date(iso)
  it('is closed when the status is closed', () => {
    assert.equal(isClosedForApplicants({ status: 'closed', deadline: null }), true)
  })
  it('stays open through the whole deadline day (Monrovia time), closes the next day', () => {
    const program = { status: 'open', deadline: '2027-01-30' }
    assert.equal(isClosedForApplicants(program, at('2027-01-30T23:59:00Z')), false)
    assert.equal(isClosedForApplicants(program, at('2027-01-31T00:00:00Z')), true)
  })
  it('has no deadline: open stays open', () => {
    assert.equal(isClosedForApplicants({ status: 'open', deadline: null }), false)
    assert.equal(acceptsApplications({ status: 'open', deadline: null }), true)
    assert.equal(acceptsApplications({ status: 'draft', deadline: null }), false)
  })
  it('formats today as YYYY-MM-DD', () => {
    assert.match(todayInMonrovia(), /^\d{4}-\d{2}-\d{2}$/)
  })
})
