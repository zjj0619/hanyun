/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // 新国风主题色
        'hanfu-moonwhite': '#F5F5F0',
        'hanfu-celadon': '#B8D8BE',
        'hanfu-vermillion': '#D84A33',
        'hanfu-inkblack': '#2A2A2A',
        'hanfu-gold': '#D4AF37',
        'hanfu-silver': '#C0C0C0',
        'hanfu-silk': '#F8E0D2',
        'hanfu-jade': '#00A86B',
        'hanfu-crimson': '#DC143C',
        'hanfu-royalblue': '#4169E1',
      },
      fontFamily: {
        'hanfu-serif': ['Noto Serif SC', 'serif'],
        'hanfu-sans': ['Noto Sans SC', 'sans-serif'],
        'hanfu-calligraphy': ['Ma Shan Zheng', 'ZCOOL XiaoWei', 'cursive'],
      },
      animation: {
        'hanfu-fade-in': 'hanfuFadeIn 0.8s ease-out',
        'hanfu-slide-up': 'hanfuSlideUp 0.6s ease-out',
        'hanfu-float': 'hanfuFloat 3s ease-in-out infinite',
      },
      keyframes: {
        hanfuFadeIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        hanfuSlideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        hanfuFloat: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
      backgroundImage: {
        'hanfu-paper': 'url("data:image/svg+xml,%3Csvg width=\'100\' height=\'100\' viewBox=\'0 0 100 100\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noise\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.01\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100\' height=\'100\' filter=\'url(%23noise)\' opacity=\'0.05\'/%3E%3C/svg%3E")',
        'hanfu-brush-stroke': 'linear-gradient(90deg, transparent, rgba(0,0,0,0.1), transparent)',
      },
    },
  },
  plugins: [],
}

