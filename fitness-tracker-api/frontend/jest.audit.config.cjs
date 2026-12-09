const base = require('./jest.config.cjs')

module.exports = {
  ...base,
  roots: ['<rootDir>/audit'],
  testMatch: [
    '<rootDir>/audit/**/*.test.ts',
    '<rootDir>/audit/**/*.test.tsx',
  ],
  testPathIgnorePatterns: ['/node_modules/'],
}
