/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'brutal-yellow': '#FFE500',
        'brutal-red': '#FF3B00',
        'brutal-blue': '#0000FF',
        'brutal-black': '#000000',
        'brutal-white': '#FFFBF0',
        'brutal-green': '#00FF41',
        // Lovable theme colors mapping to CSS variables
        background: 'var(--background)',
        foreground: 'var(--foreground)',
        ink: 'var(--ink)',
        surface: 'var(--surface)',
        'surface-muted': 'var(--surface-muted)',
        card: 'var(--card)',
        'card-foreground': 'var(--card-foreground)',
        popover: 'var(--popover)',
        'popover-foreground': 'var(--popover-foreground)',
        primary: 'var(--primary)',
        'primary-foreground': 'var(--primary-foreground)',
        secondary: 'var(--secondary)',
        'secondary-foreground': 'var(--secondary-foreground)',
        muted: 'var(--muted)',
        'muted-foreground': 'var(--muted-foreground)',
        accent: 'var(--accent)',
        'accent-foreground': 'var(--accent-foreground)',
        destructive: 'var(--destructive)',
        'destructive-foreground': 'var(--destructive-foreground)',
        border: 'var(--border)',
        input: 'var(--input)',
        ring: 'var(--ring)',
        tomato: 'var(--tomato)',
        olive: 'var(--olive)',
        veg: 'var(--olive)',
        nonveg: 'var(--tomato)',
      },
      boxShadow: {
        'brutal': '4px 4px 0px 0px #000000',
        'brutal-hover': '2px 2px 0px 0px #000000',
        'brutal-lg': '8px 8px 0px 0px #000000',
        // Lovable theme box shadows
        'brut-sm': '2px 2px 0 0 var(--ink)',
        'brut': '3px 3px 0 0 var(--ink)',
        'brut-md': '4px 4px 0 0 var(--ink)',
        'brut-lg': '6px 6px 0 0 var(--ink)',
        'brut-accent': '3px 3px 0 0 var(--tomato)',
      },
      fontFamily: {
        heading: ['"Space Grotesk"', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        display: ['"Space Grotesk"', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
      },
      animation: {
        'flip-card': 'flip-in 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards',
      },
      keyframes: {
        'flip-in': {
          '0%': { transform: 'perspective(600px) rotateY(-15deg) scale(0.95)', opacity: '0' },
          '100%': { transform: 'perspective(600px) rotateY(0deg) scale(1)', opacity: '1' },
        }
      }
    },
  },
  plugins: [],
}
