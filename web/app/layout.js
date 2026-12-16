
import Link from 'next/link';
import { AppProvider } from '@/context/AppContext';
import { AuthProvider } from '@/context/AuthContext';
import UserMenu from '@/components/UserMenu';
import './globals.css';

export const metadata = {
  title: 'MealPlanner',
  description: 'Your recipes, weekly menus and grocery lists.',
};

// Reusable decorative SVG stickers.
// These are scalable and require no external image downloads.
function KitchenSticker({ type, className = '' }) {
  return (
    <svg
      viewBox="0 0 160 160"
      className={`kitchen-sticker ${className}`}
      aria-hidden="true"
      focusable="false"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {type === 'housewife' && (
        <>
          <path
            d="M21 148 Q23 106 51 99
            L57 81 Q37 71 40 45
            Q39 12 78 8 Q121 7 128 46
            L122 82 Q116 93 103 100
            Q137 109 140 148 Z"
            fill="#fffaf0"
            stroke="#fffaf0"
            strokeWidth="13"
          />

          <path
            d="M35 50 Q27 17 64 11
            Q106 -1 124 32
            Q141 66 112 89
            L48 86 Q26 77 35 50"
            fill="#81513b"
            stroke="#57372b"
            strokeWidth="2"
          />

          <path
            d="M59 85 L58 109
            L100 109 L96 84"
            fill="#efbe9c"
            stroke="#81513b"
            strokeWidth="2"
          />

          <ellipse
            cx="80"
            cy="58"
            rx="34"
            ry="40"
            fill="#f4c7a8"
            stroke="#81513b"
            strokeWidth="2"
          />

          <path
            d="M47 44 Q49 17 83 19
            Q114 20 116 46
            Q98 40 87 29
            Q76 53 47 44"
            fill="#81513b"
            stroke="#57372b"
            strokeWidth="2"
          />

          <path
            d="M43 32 Q78 -1 110 31"
            stroke="#b64355"
            strokeWidth="8"
            fill="none"
          />

          <path
            d="M55 52 Q63 48 70 52
            M90 52 Q98 48 105 52"
            stroke="#57372b"
            strokeWidth="2"
            fill="none"
          />

          <ellipse cx="64" cy="59" rx="3" ry="4" fill="#49332e"/>
          <ellipse cx="97" cy="59" rx="3" ry="4" fill="#49332e"/>
          <ellipse cx="56" cy="72" rx="7" ry="4" fill="#e8a1a5"/>
          <ellipse cx="106" cy="72" rx="7" ry="4" fill="#e8a1a5"/>

          <path
            d="M70 77 Q81 92 93 77
            Q81 81 70 77"
            fill="#b64355"
            stroke="#963744"
          />

          <circle cx="45" cy="78" r="5" fill="#fff9e7"/>
          <circle cx="115" cy="78" r="5" fill="#fff9e7"/>

          <path
            d="M21 149 Q27 112 56 103
            L81 117 L103 103
            Q134 113 140 149 Z"
            fill="#a9cdb5"
            stroke="#315e4b"
            strokeWidth="2"
          />

          <path
            d="M54 106 L62 118
            L58 150 H109 L103 118
            L111 107 L98 103
            L94 118 H70 L67 103 Z"
            fill="#f4b9c3"
            stroke="#a63849"
            strokeWidth="2"
          />

          <path
            d="M70 134 Q81 125 92 134
            Q81 147 70 134"
            fill="#b64355"
          />
        </>
      )}

      {type === 'mixer' && (
        <>
          <path
            d="M38 19 H106 Q132 19 132 46
            Q132 67 108 67
            L104 124 H135 V144 H22
            V126 H37 Q17 111 17 78
            H79 L79 65 H38 Z"
            fill="#fffaf0"
            stroke="#fffaf0"
            strokeWidth="13"
          />

          <rect
            x="22" y="126"
            width="114" height="18"
            rx="7" fill="#9fc5ad"
            stroke="#315e4b" strokeWidth="2"
          />

          <path
            d="M99 51 H121 V129 H93 Z"
            fill="#a8cbb5"
            stroke="#315e4b"
            strokeWidth="2"
          />

          <path
            d="M40 19 H108
            Q134 19 134 43
            Q134 65 108 65
            H40 Q30 65 30 52
            V32 Q30 19 40 19"
            fill="#b6d5bf"
            stroke="#315e4b"
            strokeWidth="2"
          />

          <rect
            x="37" y="28"
            width="70" height="9"
            rx="4" fill="#e5efe0"
          />

          <circle
            cx="117" cy="43" r="9"
            fill="#f0b2bd"
            stroke="#a63849"
            strokeWidth="2"
          />

          <path
            d="M58 65 V91
            M51 85 Q39 109 58 111
            Q76 109 65 85"
            stroke="#86786f"
            strokeWidth="4"
            fill="none"
          />

          <path
            d="M17 83 H89
            Q86 124 54 126
            Q22 124 17 83"
            fill="#f1bac5"
            stroke="#a63849"
            strokeWidth="2"
          />

          <ellipse
            cx="53" cy="83"
            rx="36" ry="8"
            fill="#f8d9dc"
            stroke="#a63849"
            strokeWidth="2"
          />

          <path
            d="M32 98 Q38 113 49 116"
            stroke="#fff2e3"
            strokeWidth="5"
            fill="none"
          />
        </>
      )}

      {type === 'cherries' && (
        <>
          <path
            d="M46 95 Q67 53 81 21
            Q105 57 117 94"
            fill="none"
            stroke="#fffaf0"
            strokeWidth="17"
          />

          <circle cx="41" cy="112" r="30" fill="#fffaf0"/>
          <circle cx="119" cy="112" r="30" fill="#fffaf0"/>

          <path
            d="M45 93 Q68 49 81 21
            Q103 49 119 93"
            fill="none"
            stroke="#426d49"
            strokeWidth="6"
          />

          <path
            d="M80 27 Q40 0 24 36
            Q55 55 80 27"
            fill="#91b78e"
            stroke="#426d49"
            strokeWidth="2"
          />

          <circle
            cx="42" cy="111" r="24"
            fill="#bd3a50"
            stroke="#8a2e3d"
            strokeWidth="2"
          />

          <circle
            cx="118" cy="111" r="24"
            fill="#d45364"
            stroke="#8a2e3d"
            strokeWidth="2"
          />

          <ellipse cx="33" cy="100" rx="6" ry="9" fill="#f6b2b7"/>
          <ellipse cx="109" cy="100" rx="6" ry="9" fill="#f6b2b7"/>
        </>
      )}

      {type === 'pie' && (
        <>
          <ellipse
            cx="80" cy="115"
            rx="72" ry="20"
            fill="#fffaf0"
            stroke="#fffaf0"
            strokeWidth="10"
          />

          <ellipse
            cx="80" cy="115"
            rx="69" ry="15"
            fill="#9ec6b0"
            stroke="#315e4b"
            strokeWidth="2"
          />

          <path
            d="M20 75 H140
            L128 115 H32 Z"
            fill="#dba569"
            stroke="#855b38"
            strokeWidth="2"
          />

          <ellipse
            cx="80" cy="75"
            rx="61" ry="26"
            fill="#bd5460"
            stroke="#855b38"
            strokeWidth="4"
          />

          <path
            d="M29 65 L100 97
            M47 53 L121 89
            M72 50 L136 77
            M28 85 L96 52
            M49 96 L120 58
            M76 100 L136 71"
            fill="none"
            stroke="#efc88a"
            strokeWidth="10"
          />

          <path
            d="M56 35 Q45 23 57 11
            M84 35 Q72 23 85 9
            M111 35 Q99 23 111 11"
            fill="none"
            stroke="#aa8371"
            strokeWidth="3"
          />
        </>
      )}
    </svg>
  );
}

const navigation = [
  { href: '/recipes', label: 'Recipe Box' },
  { href: '/recipes/new', label: '+ New Recipe' },
  { href: '/mealplans', label: 'Weekly Meal Plans' },
  { href: '/mealplans/new', label: '+ New Meal Plan' },
  { href: '/popular', label: 'Popular Recipes' },
  { href: '/categories', label: 'Browse Categories' },
];

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AppProvider>
          <AuthProvider>

            <header className="site-header">
              <div className="masthead">

                <div className="brand-panel">

                  <KitchenSticker
                    type="housewife"
                    className="sticker-left"
                  />

                  <Link href="/recipes" className="brand">
                    <span className="brand-tag">
                      The little kitchen companion
                    </span>

                    <span className="brand-name">
                      MealPlanner
                    </span>

                    <span className="brand-motto">
                      Good food, happy hearts!
                    </span>
                  </Link>

                  <KitchenSticker
                    type="mixer"
                    className="sticker-right"
                  />

                </div>

                <div className="user-menu">
                  <UserMenu />
                </div>

              </div>

              <nav
                className="site-nav"
                aria-label="Main navigation"
              >
                {navigation.map(item => (
                  <Link
                    key={item.href}
                    href={item.href}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </header>

            <main className="site-main">
              <div className="page-decoration">
                <KitchenSticker type="cherries" />

                <span>
                  From our kitchen to yours
                </span>

                <KitchenSticker type="pie" />
              </div>

              {children}
            </main>

            <footer className="site-footer">
              Made for the love of home cooking.

              <small>
                MealPlanner · CPAN212 Group 6 © 2026
              </small>
            </footer>

          </AuthProvider>
        </AppProvider>
      </body>
    </html>
  );
}
