/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#e8f0fe',
          100: '#c6dafc',
          200: '#a3c4fa',
          300: '#8ab4f8',
          400: '#669df6',
          500: '#4285f4',
          600: '#1a73e8',
          700: '#1967d2',
          800: '#185abc',
          900: '#0d47a1',
        },
        surface: {
          50: '#f8f9fa',
          100: '#f1f3f4',
          200: '#e8eaed',
          300: '#dadce0',
          400: '#bdc1c6',
          500: '#9aa0a6',
          600: '#80868b',
          700: '#5f6368',
          800: '#3c4043',
          900: '#2d2d2d',
          950: '#1e1e1e',
        },
        dark: {
          50: '#e8eaed',
          100: '#dadce0',
          200: '#bdc1c6',
          300: '#9aa0a6',
          400: '#80868b',
          500: '#5f6368',
          600: '#3c4043',
          700: '#2d2d2d',
          800: '#1e1e1e',
          900: '#171717',
        },
        glass: {
          DEFAULT: 'rgba(255,255,255,0.06)',
          hover: 'rgba(255,255,255,0.1)',
          border: 'rgba(255,255,255,0.12)',
          light: 'rgba(255,255,255,0.03)',
        },
      },
      fontFamily: {
        sans: ['"Google Sans"', '"Product Sans"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['"Google Sans"', '"Product Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      backdropBlur: {
        xs: '2px',
      },
      boxShadow: {
        material: '0 1px 3px rgba(0,0,0,0.3), 0 1px 2px rgba(0,0,0,0.15)',
        'material-md': '0 4px 6px rgba(0,0,0,0.3), 0 2px 4px rgba(0,0,0,0.12)',
        'material-lg': '0 10px 20px rgba(0,0,0,0.3), 0 4px 8px rgba(0,0,0,0.12)',
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-in-out',
        'slide-up': 'slideUp 0.2s ease-out',
        'slide-down': 'slideDown 0.2s ease-out',
        'pulse-dot': 'pulseDot 1.4s infinite ease-in-out',
        'gradient': 'gradient 4s ease infinite',
        'float': 'float 3s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'shimmer': 'shimmer 2s infinite linear',
        'ripple': 'ripple 0.6s linear',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        pulseDot: {
          '0%, 80%, 100%': { transform: 'scale(0)' },
          '40%': { transform: 'scale(1)' },
        },
        gradient: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        glow: {
          '0%': { boxShadow: '0 0 20px rgba(66,133,244,0.3)' },
          '100%': { boxShadow: '0 0 40px rgba(26,115,232,0.3)' },
        },
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        ripple: {
          '0%': { transform: 'scale(0)', opacity: '0.5' },
          '100%': { transform: 'scale(4)', opacity: '0' },
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-accent': 'linear-gradient(135deg, #4285f4, #1a73e8, #669df6)',
        'gradient-accent-hover': 'linear-gradient(135deg, #1a73e8, #1967d2, #4285f4)',
        'gradient-subtle': 'linear-gradient(180deg, rgba(66,133,244,0.1) 0%, transparent 100%)',
        'gradient-card': 'linear-gradient(135deg, rgba(66,133,244,0.12), rgba(26,115,232,0.08))',
      },
    },
  },
  plugins: [],
}
