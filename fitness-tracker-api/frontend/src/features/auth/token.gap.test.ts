import { getTokenExpiry, getTokenSubject } from './token'

describe('auth token helpers - payload edge cases', () => {
  it('returns null expiry when token payload has no exp claim', () => {
    expect(getTokenExpiry('header.eyJzdWIiOiJ1c2VyLTEifQ==.signature')).toBeNull()
  })

  it('returns null subject when token payload has no sub claim', () => {
    expect(getTokenSubject('header.eyJleHAiOjEyMzQ1Njc4OTB9.signature')).toBeNull()
  })

  it('returns expiry in milliseconds when exp claim is present', () => {
    expect(getTokenExpiry('header.eyJleHAiOjEyMzQ1Njc4OTB9.signature')).toBe(1234567890000)
  })

  it('returns subject from token payload', () => {
    expect(getTokenSubject('header.eyJzdWIiOiJ1c2VyLTEifQ==.signature')).toBe('user-1')
  })
})
