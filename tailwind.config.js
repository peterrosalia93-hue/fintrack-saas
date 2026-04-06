export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#78716C',
        secondary: '#44403C',
        accent: '#A39171',
        background: '#F5F5F4',
        surface: '#FFFFFF',
        'text-primary': '#1C1917',
        'text-secondary': '#78716C',
        success: '#65A30D',
        danger: '#B91C1C',
      },
      fontFamily: {
        heading: ['Poppins', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
}