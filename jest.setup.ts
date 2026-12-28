import '@testing-library/jest-dom'

// jsdom has no canvas and no media queries. The stage stays off, so links are plain links.
if (typeof window !== 'undefined') {
  HTMLCanvasElement.prototype.getContext = (() => null) as never
  window.matchMedia = ((q: string) => ({ matches: false, media: q })) as never
}

jest.mock('next/router', () => ({
  useRouter: () => ({ pathname: '/', query: {}, push: jest.fn() }),
}))
