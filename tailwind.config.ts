import type { Config } from 'tailwindcss';
import typography from '@tailwindcss/typography';

export default {
  content: ['./src/**/*.{astro,html,ts,tsx,mdx}'],
  prefix: '',
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: '1.25rem', md: '2rem' },
      screens: {
        '2xl': '1280px',
      },
    },
    extend: {
      colors: {
        ground: 'var(--ground)',
        surface: 'var(--surface)',
        chip: 'var(--chip)',
        line: 'var(--line)',
        'line-strong': 'var(--line-strong)',
        ink: 'var(--ink)',
        'ink-soft': 'var(--ink-soft)',
        'ink-body': 'var(--ink-body)',
        stage: 'var(--stage)',
        'stage-raised': 'var(--stage-raised)',
        'on-stage': 'var(--on-stage)',
        'on-stage-soft': 'var(--on-stage-soft)',
        tracer: 'var(--tracer)',
        'tracer-ink': 'var(--tracer-ink)',
        gps: 'var(--gps)',
        'gps-ink': 'var(--gps-ink)',
        accent: 'var(--accent)',
      },
      fontFamily: {
        display: 'var(--font-display)',
        sans: 'var(--font-sans)',
      },
      fontSize: {
        'title-2': ['24px', { lineHeight: '1.15', letterSpacing: '-0.02em', fontWeight: '600' }],
        'title-3': ['19px', { lineHeight: '1.3', letterSpacing: '-0.01em', fontWeight: '600' }],
        'body-lg': ['19px', { lineHeight: '1.55' }],
        body: ['17px', { lineHeight: '1.6' }],
        chip: ['15px', { fontWeight: '500' }],
        subhead: ['15px', { lineHeight: '1.5' }],
        caption: ['13px', { lineHeight: '1.45' }],
      },
      borderRadius: {
        sm: 'var(--radius-sm)',
        DEFAULT: 'var(--radius)',
        lg: 'var(--radius-lg)',
        pill: 'var(--radius-pill)',
      },
      boxShadow: {
        lift: 'var(--shadow-lift)',
        media: 'var(--shadow-media)',
        focus: 'var(--shadow-focus)',
      },
    },
  },
  plugins: [typography],
} satisfies Config;
