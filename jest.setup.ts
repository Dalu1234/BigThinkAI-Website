import '@testing-library/jest-dom'

// The nav reads the current path. Tests that care about it override this.
jest.mock('next/router', () => ({ useRouter: () => ({ pathname: '/' }) }))
