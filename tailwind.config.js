/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        enamel: '#F1F5F2',      // base background — tooth-enamel off-white/mint
        enamel2: '#E8EEE9',
        ink: {
          DEFAULT: '#16312E',   // deep molar-teal, primary text/dark surfaces
          700: '#1F3D3A',
          600: '#2B504B'
        },
        turmeric: {
          DEFAULT: '#D89B3C',   // primary warm accent / CTAs
          600: '#C2832A',
          100: '#FBEBD2'
        },
        gum: {
          DEFAULT: '#E8B4A8',   // soft secondary accent
          50: '#FAEBE6'
        },
        line: '#D9E2DC'
      },
      fontFamily: {
        display: ['"Fraunces"', 'serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace']
      },
      borderRadius: {
        sm: '4px',
        DEFAULT: '6px',
        lg: '14px',
        xl: '24px'
      },
      boxShadow: {
        soft: '0 1px 2px rgba(22,49,46,0.04), 0 8px 24px -12px rgba(22,49,46,0.18)'
      }
    }
  },
  plugins: []
}
