/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        canvas:   '#F8F7F4',
        surface:  '#FFFFFF',
        surface2: '#F1EFEB',
        ink1:     '#201D1B',
        ink2:     '#706B66',
        ink3:     '#A29D97',
        border:   '#E4E0DB',
        coral:    '#F26372',
        coralP:   '#D95061',
        coralT:   '#FCE8EB',
      },
      borderRadius: {
        '2.5xl': '20px',
      },
      scale: {
        '98': '0.98',
      },
    },
  },
  plugins: [],
};
