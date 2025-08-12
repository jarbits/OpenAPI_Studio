// Path: tailwind.config.ts
import type { Config } from 'tailwindcss'
import plugin from 'tailwindcss/plugin'

const config: Config = {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    container: {
      center: true,
      screens: {
        sm: '1080px',
        md: '1280px',
        lg: '1440px',
        xl: '1600px',
        '2xl': '1920px',
      },
    },
    extend: {
      colors: {
        // 自定義綠色系
        'h2m-green': {
          50: '#F5F9F2',
          100: '#EAEFE5',
          200: '#D5E6CA',
          300: '#BCE0A4',
          400: '#9ED582',
          500: '#73AF4B',
          600: '#5D8C3D',
          700: '#466A2E',
          800: '#30471F',
          900: '#1A230F',
          950: '#0D1208',
        },
        // 自定義藍色系
        'h2m-blue': {
          50: '#E4F9F5',
          100: '#CBEEE9',
          200: '#A6E1D9',
          300: '#7DCEC5',
          400: '#51B9B2',
          500: '#24B6BA',
          600: '#1D919A',
          700: '#166D73',
          800: '#0F494D',
          900: '#0F3242',
          950: '#081923',
        },
        // 保留原有 teal 色系但調整以便與新色系協調
        'teal': {
          50: '#E6FFFA',
          100: '#B2F5EA',
          200: '#81E6D9',
          300: '#4FD1C5',
          400: '#38B2AC',
          500: '#319795',
          600: '#2C7A7B',
          700: '#285E61',
          800: '#234E52',
          900: '#1D4044',
          950: '#0F2C2D',
        },
        'cyan': {
          950: '#083344',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'spin-slow': 'spin 3s linear infinite',
      },
    },
  },
  plugins: [
    plugin(({ addUtilities }) => {
      addUtilities({
        '.bg-gradient-h2m-green': {
          'background-image': 'linear-gradient(to right, var(--tw-gradient-stops))',
          '--tw-gradient-from': '#73AF4B',
          '--tw-gradient-to': '#466A2E',
          '--tw-gradient-stops': 'var(--tw-gradient-from), var(--tw-gradient-to)',
        },
        '.bg-gradient-cyan': {
          'background-color': '#083344',
        },
        '.bg-gradient-h2m-mixed': {
          'background-image': 'linear-gradient(to right, var(--tw-gradient-stops))',
          '--tw-gradient-from': '#73AF4B',
          '--tw-gradient-to': '#24B6BA',
          '--tw-gradient-stops': 'var(--tw-gradient-from), var(--tw-gradient-to)',
        },
      })
    }),
  ],
}

export default config