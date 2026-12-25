import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { acceptsApplications, isClosedForApplicants, todayInMonrovia } from '../src/lib/programRules.js'
import { detectImageType } from '../src/lib/imageType.js'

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

describe('image type check', () => {
  it('knows jpeg, png and webp by their first bytes and nothing else', () => {
    assert.equal(detectImageType(Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(20)])).ext, 'jpg')
    assert.equal(detectImageType(Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(20)])).ext, 'png')
    assert.equal(detectImageType(Buffer.concat([Buffer.from('RIFF'), Buffer.alloc(4), Buffer.from('WEBP'), Buffer.alloc(8)])).ext, 'webp')
    assert.equal(detectImageType(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>')), null)
    assert.equal(detectImageType(Buffer.from('GIF89a......')), null)
  })
})
