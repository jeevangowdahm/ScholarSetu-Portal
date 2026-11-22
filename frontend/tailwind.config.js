/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: '#172746',
        'aurora-purple': '#8798F7',
        'aurora-cyan': '#65CFC3',
        'aurora-cyan-dark': '#145A53',
        'aurora-navy': '#172746',
        'aurora-indigo': '#263B73',
        arctic: {
          white: '#F4F8FF',
          ground: '#F7F9FF',
          ice: '#DCEAFF',
          glacier: '#A9C8FF',
          glass: 'rgba(216, 229, 255, 0.55)',
          periwinkle: '#8798F7',
          lavender: '#A99AEF',
          indigo: '#263B73',
          navy: '#172746',
          mint: '#65CFC3',
          mintDark: '#145A53',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
      },
      boxShadow: {
        'glass-sm': '0 8px 24px -6px rgba(38, 59, 115, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.8)',
        'glass-md': '0 16px 36px -10px rgba(38, 59, 115, 0.12), inset 0 1px 1px 0 rgba(255, 255, 255, 0.9)',
        'glass-lg': '0 24px 48px -12px rgba(38, 59, 115, 0.16), 0 0 24px 2px rgba(101, 207, 195, 0.18)',
        'glow-periwinkle': '0 0 20px rgba(135, 152, 247, 0.4)',
        'glow-mint': '0 0 20px rgba(101, 207, 195, 0.4)',
      },
      backdropBlur: {
        'glass': '24px',
        'glass-lg': '32px',
      },
      borderWidth: {
        'glass': '1px',
      },
      animation: {
        'aurora-slow': 'aurora 14s ease infinite alternate',
        'pulse-subtle': 'pulseSubtle 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        aurora: {
          '0%': { backgroundPosition: '0% 50%' },
          '100%': { backgroundPosition: '100% 50%' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: 1 },
          '50%': { opacity: 0.8 },
        },
      },
    },
  },
  plugins: [],
}
