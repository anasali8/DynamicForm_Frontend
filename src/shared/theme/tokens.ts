export const themeTokens = {
  colors: {
    background: '#303030',
    primary: '#003E31',
    white: '#FFFFFF',
    lightGray: '#DFE4E3',
  },
  fonts: {
    text: 'Inter',
    numeric: 'ChevMono',
  },
} as const

export type ThemeTokens = typeof themeTokens
