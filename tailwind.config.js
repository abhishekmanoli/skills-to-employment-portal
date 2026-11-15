/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#FAFAFA',
        surface: '#FFFFFF',
        card: '#FFFFFF',
        border: '#E5E5E5',
        'primary-text': '#171717',
        'secondary-text': '#737373',
        'muted-text': '#A3A3A3',
        brand: {
          50: '#F0F6FF',
          100: '#E0EDFE',
          200: '#BAE6FD',
          500: '#3B82F6',
          600: '#2563EB', // Primary accent
          700: '#1D4ED8',
          800: '#1E40AF',
          900: '#0F172A',
        },
        status: {
          success: '#16A34A',
          warning: '#D97706',
          error: '#DC2626',
          info: '#2563EB',
        },
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        heading: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        'subtle': '0 1px 2px 0 rgba(0, 0, 0, 0.04)',
        'card': '0 1px 3px 0 rgba(0, 0, 0, 0.04), 0 1px 2px -1px rgba(0, 0, 0, 0.02)',
        'elevated': '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -2px rgba(0, 0, 0, 0.03)',
      },
      borderRadius: {
        'lg': '0.5rem', // 8px minimal radius
        'xl': '0.625rem', // 10px
        '2xl': '0.75rem', // 12px
      }
    },
  },
  plugins: [],
};
