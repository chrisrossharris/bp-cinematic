/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        charcoal: '#121416',
        cream: '#f3ecdc',
        signal: '#8fa8b3',
        ink: '#1f2428'
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Manrope"', 'system-ui', 'sans-serif']
      },
      letterSpacing: {
        micro: '0.12em'
      },
      maxWidth: {
        prosewide: '72ch'
      }
    }
  },
  plugins: []
};
