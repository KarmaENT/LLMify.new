/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      colors: {
        background: '#09090b', // zinc-950
        foreground: '#fafafa', // zinc-50
        card: '#18181b', // zinc-900
        'card-foreground': '#fafafa', // zinc-50
        'popover': '#09090b', // zinc-950
        'popover-foreground': '#fafafa', // zinc-50
        primary: '#22d3ee', // cyan-400
        'primary-foreground': '#18181b', // zinc-900
        secondary: '#27272a', // zinc-800
        'secondary-foreground': '#fafafa', // zinc-50
        muted: '#27272a', // zinc-800
        'muted-foreground': '#a1a1aa', // zinc-400
        accent: '#27272a', // zinc-800
        'accent-foreground': '#fafafa', // zinc-50
        destructive: '#f87171', // red-400
        'destructive-foreground': '#fafafa', // zinc-50
        border: '#27272a', // zinc-800
        input: '#27272a', // zinc-800
        ring: '#22d3ee', // cyan-400
      },
      keyframes: {
        fadeInUp: {
          from: {
            opacity: 0,
            transform: 'translateY(1rem)',
          },
          to: {
            opacity: 1,
            transform: 'translateY(0)',
          },
        },
        shimmer: {
            '100%': { transform: 'translateX(100%)' },
        }
      },
      animation: {
        fadeInUp: 'fadeInUp 0.6s ease-out forwards',
        shimmer: 'shimmer 1.5s infinite',
      }
    }
  },
  plugins: [],
}
