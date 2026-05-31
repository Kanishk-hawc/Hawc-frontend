// module.exports = {
//   purge: ['./src/**/*.{js,jsx,ts,tsx}', './public/index.html'],
//   darkMode: 'class', // or 'media' or 'class'
//   theme: {
//     extend: {
//       fontFamily: {
//         custom: ['"Segoe UI"', 'Roboto', 'sans-serif'],
//       },
//     },
//   },
//   variants: {
//     extend: {},
//   },
//   plugins: [],
// };


// tailwind.config.js
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}', './public/index.html'], 
  darkMode: 'class',
  theme: {
    extend: {
      keyframes: {
        spinLoader: {
          "0%": { transform: "rotate(0deg)", borderTopWidth: "10px", borderTopColor: "#65c7f7" },
          "50%": { borderTopWidth: "5px", borderTopColor: "#a8e2ff" },
          "100%": { transform: "rotate(360deg)", borderTopWidth: "10px", borderTopColor: "#65c7f7" },
        },
        'gradient-x': {
          '0%, 100%': {
            'background-size': '200% 200%',
            'background-position': 'left center'
          },
          '50%': {
            'background-size': '200% 200%',
            'background-position': 'right center'
          },
        },
        'progress': {
          '0%': { width: '0%' },
          '50%': { width: '100%' },
          '100%': { width: '0%' },
        },
      },
      animation: {
        spinLoader: "spinLoader 2s cubic-bezier(0.65, 0.05, 0.36, 1) infinite",
        'gradient-x': 'gradient-x 3s ease infinite',
        'spin-slow': 'spin 3s linear infinite',
        'progress': 'progress 2s ease-in-out infinite',
      },
      fontFamily: {
        custom: ['"Segoe UI"', 'Roboto', 'sans-serif'],
      },
      container: {
        center: true,
        padding: '1rem',
      },
      backgroundImage: {
        'dark-gradient': 'linear-gradient(to right, #434343, #000000)',
      },
    },
  },
  plugins: [],
};
