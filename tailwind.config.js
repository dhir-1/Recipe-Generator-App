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
      },
      boxShadow: {
        'brutal': '4px 4px 0px 0px #000000',
        'brutal-hover': '2px 2px 0px 0px #000000',
        'brutal-lg': '8px 8px 0px 0px #000000',
      },
      fontFamily: {
        heading: ['"Space Grotesk"', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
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
