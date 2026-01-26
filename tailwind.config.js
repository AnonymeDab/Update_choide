const path = require('path');

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    path.resolve(__dirname, './views/**/*.{ejs,html,js}'),
    path.resolve(__dirname, './views/partials/**/*.{ejs,html}'),
    path.resolve(__dirname, './public/**/*.{js,html}'),
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
