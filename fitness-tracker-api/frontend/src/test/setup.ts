import '@testing-library/jest-dom'
import { TextDecoder, TextEncoder } from 'node:util'

Object.assign(globalThis, { TextDecoder, TextEncoder })

beforeEach(() => {
  localStorage.clear()
  window.scrollTo = jest.fn() as unknown as typeof window.scrollTo
})
