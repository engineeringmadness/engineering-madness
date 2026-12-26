export interface Product {
  name: string
  description: string
  url: string
  meta: string
  image: string
}

export const products: Product[] = [
  {
    name: 'Rational Health',
    description:
      'A nutrition app that teaches the fundamentals, runs the numbers with vetted calculators, and plans meals around real life instead of the latest fad.',
    url: 'https://rationalhealth.app/',
    meta: 'Web app · Nutrition · AI advisor',
    image: '/rational-health.png',
  },
  {
    name: 'Dux4j',
    description:
      'Simple, elegant Redux-like state management for Java. Unidirectional state and predictable updates without pulling a framework into your codebase.',
    url: 'https://github.com/engineeringmadness/dux4j',
    meta: 'Java library · State management · Open source',
    image: '/dux4j.png',
  },
]
