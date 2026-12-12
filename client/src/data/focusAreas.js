import { themes } from './themes'

export const focusSection = {
  eyebrow: 'Thematic Areas',
  heading: 'Our Focus',
}

export const focusAreas = themes.map(({ title, path, image }) => ({ title, to: path, image }))
