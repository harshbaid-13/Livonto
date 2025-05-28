/** @type {import('tailwindcss').Config} */
const config =  {
  darkMode: ["class"],
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "../../packages/ui/src/**/*.{js,ts,jsx,tsx}",
  ],
  plugins: [require("tailwindcss-animate"), require("@tailwindcss/forms")],
};

export default config;
