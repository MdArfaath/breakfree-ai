/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Material 3 inspired color palette
        primary: {
          light: '#0f766e', // teal-700
          DEFAULT: '#0d9488', // teal-600
          dark: '#14b8a6', // teal-500
          container: {
            light: '#ccfbf1', // teal-100
            dark: '#115e59', // teal-800
          }
        },
        secondary: {
          light: '#4f46e5', // indigo-600
          DEFAULT: '#6366f1', // indigo-500
          dark: '#818cf8', // indigo-400
          container: {
            light: '#e0e7ff', // indigo-100
            dark: '#3730a3', // indigo-800
          }
        },
        accent: {
          light: '#e11d48', // rose-600
          DEFAULT: '#f43f5e', // rose-500
          dark: '#fb7185', // rose-400
          container: {
            light: '#ffe4e6', // rose-100
            dark: '#9f1239', // rose-900
          }
        },
        neutral: {
          surface: {
            light: '#f8fafc', // slate-50
            dark: '#0f172a', // slate-900
          },
          card: {
            light: 'rgba(255, 255, 255, 0.7)',
            dark: 'rgba(15, 23, 42, 0.65)'
          },
          border: {
            light: 'rgba(226, 232, 240, 0.8)',
            dark: 'rgba(51, 65, 85, 0.5)'
          }
        }
      },
      fontFamily: {
        sans: ['Inter', 'Outfit', 'system-ui', '-apple-system', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
        'fade-in': 'fadeIn 0.3s ease-out forwards',
        'slide-up': 'slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'breath': 'breath 8s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(16px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        breath: {
          '0%, 100%': { transform: 'scale(1)', opacity: '0.8' },
          '45%': { transform: 'scale(1.12)', opacity: '1' },
          '55%': { transform: 'scale(1.12)', opacity: '1' },
          '95%': { transform: 'scale(1)', opacity: '0.8' }
        }
      },
      backdropBlur: {
        xs: '2px',
      }
    },
  },
  plugins: [],
}
