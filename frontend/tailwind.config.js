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
                primary: {
                    light: '#0F172A', // Deep Blue/Slate for Light Mode
                    dark: '#0EA5E9',  // Calm Blue for Dark Mode
                },
                secondary: {
                    light: '#10B981', // Emerald
                    dark: '#14B8A6',  // Teal
                },
                accent: {
                    light: '#4F46E5', // Indigo for highlights
                    dark: '#818CF8',
                },
                background: {
                    light: '#FDFDFF', // Soft White
                    dark: '#0B0F1A',  // Deep Graphite/Navy
                },
                surface: {
                    light: '#FFFFFF',
                    dark: '#111827',  // Elevated Dark Cards
                    muted: '#F1F5F9',
                    'muted-dark': '#1F2937',
                },
                text: {
                    light: '#1E293B', // Charcoal/Slate
                    dark: '#F9FAFB',  // Soft off-white
                    muted: '#64748B',
                }
            },
            fontFamily: {
                sans: ['Inter', 'SF Pro Text', 'system-ui', 'sans-serif'],
                heading: ['Outfit', 'Inter', 'SF Pro Display', 'system-ui', 'sans-serif'],
            },
            boxShadow: {
                'premium': '0 10px 40px -10px rgba(0, 0, 0, 0.04)',
                'premium-hover': '0 20px 50px -12px rgba(0, 0, 0, 0.08)',
                'premium-dark': '0 10px 40px -10px rgba(0, 0, 0, 0.4)',
                'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.07)',
            },
            animation: {
                'fade-in': 'fadeIn 0.5s ease-out forwards',
                'slide-up': 'slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards',
                'shimmer': 'shimmer 2s infinite linear',
            },
            keyframes: {
                fadeIn: {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
                slideUp: {
                    '0%': { opacity: '0', transform: 'translateY(20px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
                shimmer: {
                    '0%': { backgroundPosition: '-200% 0' },
                    '100%': { backgroundPosition: '200% 0' },
                }
            }
        },
    },
    plugins: [],
}
