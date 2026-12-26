import { defineTheme } from '@astryxdesign/core/theme';
import { neutralTheme } from '@astryxdesign/theme-neutral/built';

/**
 * Manarat Science Club palette: warm paper and ink carried by the three primaries.
 * Red is the club's action colour, blue its method, and yellow its signal.
 * Solid blocks are reserved for those three; page surfaces stay paper.
 * Light mode is the primary mode; dark mode keeps the same hues toned for low light.
 */
export const mscTheme = defineTheme({
  name: 'msc',
  extends: neutralTheme,

  typography: {
    scale: { base: 16, ratio: 1.25 },
    body: { family: 'Space Grotesk', fallbacks: 'ui-sans-serif, system-ui, sans-serif' },
    heading: { weight: 'bold', weights: { 1: 'bold', 2: 'bold', 3: 'bold' } },
    code: { family: 'ui-monospace', fallbacks: 'SFMono-Regular, Menlo, monospace' },
  },

  radius: { base: 6, multiplier: 1.15 },

  motion: { fast: 160, medium: 380, slow: 900, ratio: 0.75 },

  tokens: {
    '--text-heading-1-size': 'var(--font-size-4xl)',
    '--text-heading-2-size': 'var(--font-size-3xl)',
    '--text-heading-3-size': 'var(--font-size-xl)',
    '--text-heading-4-size': 'var(--font-size-lg)',
    '--font-family-body':
      'var(--font-display, Space Grotesk), ui-sans-serif, system-ui, sans-serif',
    '--font-family-heading':
      'var(--font-display, Space Grotesk), ui-sans-serif, system-ui, sans-serif',

    '--color-accent': ['#C42018', '#FF6B5E'],
    '--color-on-accent': ['#FFFDF8', '#1A1008'],
    '--color-text-accent': ['#C0201A', '#FF9086'],
    '--color-icon-accent': ['#E4322B', '#FF8A80'],
    '--color-accent-muted': ['#E4322B24', '#FF6B5E2E'],

    '--color-background-body': ['#FAF5EA', '#12100E'],
    '--color-background-surface': ['#FFFDF8', '#1A1714'],
    '--color-background-card': ['#FFFFFF', '#221E1A'],
    '--color-background-popover': ['#FFFDF8', '#262220'],
    '--color-background-muted': ['#F1E9D8', '#221E1A'],
    '--color-background-inverted': ['#12100E', '#FAF5EA'],

    '--color-text-primary': ['#12100E', '#FAF5EA'],
    '--color-text-secondary': ['#5A5348', '#C6BCAB'],
    '--color-text-disabled': ['#A79C8A', '#6D6459'],
    '--color-icon-primary': ['#12100E', '#FAF5EA'],
    '--color-icon-secondary': ['#5F574B', '#BDB3A3'],
    '--color-icon-disabled': ['#A79C8A', '#6D6459'],

    '--color-border': ['#E4DAC6', '#332D26'],
    '--color-border-emphasized': ['#C7B99F', '#4A4238'],
    '--color-neutral': ['#12100E14', '#FAF5EA24'],
    '--color-overlay': ['#12100E5C', '#0000008C'],
    '--color-overlay-hover': ['#12100E0C', '#FAF5EA0C'],
    '--color-overlay-pressed': ['#12100E1A', '#FAF5EA1A'],
    '--color-tint-hover': ['black', 'white'],

    '--color-track': ['#E4DAC6', '#3A342C'],
    '--color-skeleton': ['#E9E0CE', '#332D26'],
    '--color-shadow': ['#12100E1A', '#00000066'],

    '--color-background-blue': ['#1B4DFF1F', '#4C7DFF2E'],
    '--color-border-blue': ['#1B4DFF', '#8FAAFF'],
    '--color-icon-blue': ['#1B4DFF', '#A3B8FF'],
    '--color-text-blue': ['#12308F', '#C2D2FF'],

    '--color-background-yellow': ['#FFC53D3D', '#FFC53D2E'],
    '--color-border-yellow': ['#C98A00', '#E0A400'],
    '--color-icon-yellow': ['#E09600', '#FFCE4D'],
    '--color-text-yellow': ['#6B4A00', '#FFD98A'],

    '--color-background-red': ['#E4322B24', '#FF6B5E2E'],
    '--color-border-red': ['#E4322B', '#FF8A80'],
    '--color-icon-red': ['#D0221C', '#FF9A92'],
    '--color-text-red': ['#8C0F0A', '#FFBDB6'],

    '--color-warning': ['#E0A400', '#FFCE4D'],
    '--color-on-warning': ['#12100E', '#12100E'],
    '--color-warning-muted': ['#FFC53D3D', '#FFC53D2E'],

    '--shadow-low': '0 1px 2px #12100E14, 0 2px 0 #12100E0A',
    '--shadow-med': '0 2px 4px #12100E14, 0 10px 24px #12100E14',
    '--focus-outline-color': 'var(--color-accent)',
  },

  localTokens: {
    /* Solid primaries, used only for the colour-key panels and the closing callout. */
    '--msc-red': ['#C42018', '#FF6B5E'],
    '--msc-red-deep': ['#8C0F0A', '#FFBDB6'],
    '--msc-red-on-dark': ['#FF8A80', '#FF8A80'],
    '--msc-ink': ['#12100E', '#FAF5EA'],
    '--msc-paper': ['#FAF5EA', '#12100E'],
    '--msc-paper-bright': ['#FFFDF8', '#1A1714'],

    /* Blue: method, structure, and the offset plate behind artwork. */
    '--msc-blue': ['#1B4DFF', '#7D9BFF'],
    '--msc-blue-deep': ['#12308F', '#C2D2FF'],
    '--msc-blue-soft': ['#E2E8FF', '#1B2440'],
    '--msc-blue-on-dark': ['#A3B8FF', '#A3B8FF'],

    /* Yellow: signal, calendar, and the stamp on a page. */
    '--msc-yellow': ['#FFC53D', '#FFD166'],
    '--msc-yellow-deep': ['#6B4A00', '#FFE29A'],
    '--msc-yellow-soft': ['#FFF1C9', '#332A14'],
    '--msc-yellow-on-dark': ['#FFD98A', '#FFD98A'],

    /* Text that sits on the solid primaries. */
    '--msc-on-red': ['#FFFDF8', '#1A1008'],
    '--msc-on-blue': ['#FFFDF8', '#0B1020'],
    '--msc-on-yellow': ['#12100E', '#12100E'],
  },

  components: {
    button: {
      base: {
        borderRadius: 'var(--radius-full)',
        fontWeight: 'var(--font-weight-semibold)',
        letterSpacing: '0.01em',
      },
      'variant:secondary': {
        borderWidth: '1.5px',
        borderStyle: 'solid',
        borderColor: 'var(--color-text-primary)',
      },
      'variant:ghost': {
        borderWidth: '1.5px',
        borderStyle: 'solid',
        borderColor: 'var(--color-border-emphasized)',
      },
    },
    card: {
      base: {
        borderRadius: 'var(--radius-container)',
        borderWidth: '1.5px',
        borderColor: 'var(--color-border-emphasized)',
      },
    },
    badge: {
      base: { borderWidth: '1px', borderStyle: 'solid' },
    },
    heading: {
      base: { letterSpacing: '-0.02em' },
      'level:1': { letterSpacing: '-0.035em', lineHeight: '1.02' },
      'level:2': { letterSpacing: '-0.03em', lineHeight: '1.05' },
      'type:display-1': { fontWeight: 'var(--font-weight-bold)', lineHeight: '1.02' },
      'type:display-1+level:1': { fontWeight: 'var(--font-weight-bold)' },
      'type:display-2': { fontWeight: 'var(--font-weight-bold)', lineHeight: '1.05' },
      'type:display-2+level:1': { fontWeight: 'var(--font-weight-bold)' },
    },
    text: {
      'type:body': { lineHeight: '1.6' },
      'type:large': { lineHeight: '1.55' },
    },
  },
});
