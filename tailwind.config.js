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
                sidebar: '#0f1724',
                'sidebar-light': '#1a2535',
                accent: '#f5c842',
                'accent-dark': '#d4a91a',
                background: '#f7f5f0',
                'card-bg': '#ffffff',
                muted: '#6b7280',
            },
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
                serif: ['Playfair Display', 'serif'],
            },
            borderRadius: {
                '4xl': '2rem',
            },
            boxShadow: {
                card: '0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.06)',
                'card-hover': '0 4px 12px rgba(0,0,0,0.12)',
            },
        },
    },
    plugins: [],
}
