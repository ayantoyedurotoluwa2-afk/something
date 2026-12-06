import type { Config } from 'tailwindcss';
export default {
  content: ['./src/**/*.{ts,tsx}'],
  theme: { extend: { colors: { ink: '#111111', mute: '#777777', line: '#E6E6E6', paper: '#F6F6F4' },
    letterSpacing: { wide2: '0.18em' } } },
  plugins: [],
} satisfies Config;
