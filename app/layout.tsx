import type { Metadata, Viewport } from 'next'
import { Inter, JetBrains_Mono, Manrope, Source_Serif_4, Unbounded } from 'next/font/google'
import { BottomNav } from '@/components/shell/BottomNav'
import { Providers } from '@/components/shell/Providers'
import { StyleButton } from '@/components/shell/StyleButton'
import { StyleSweep } from '@/components/shell/StyleSweep'
import { Toaster } from '@/components/shell/Toaster'
import { TopNav } from '@/components/shell/TopNav'
import { DEFAULT_STYLE, STYLE_BOOT_SCRIPT, STYLES } from '@/lib/styles'
import './globals.css'

// Floodlights (default) fonts are preloaded; Classic and Pulse fonts load only when used.
const inter = Inter({ variable: '--font-inter', subsets: ['latin'] })
const mono = JetBrains_Mono({ variable: '--font-jbmono', subsets: ['latin'] })
const serif = Source_Serif_4({ variable: '--font-serif', subsets: ['latin'], preload: false })
const unbounded = Unbounded({ variable: '--font-unbounded', subsets: ['latin'], preload: false })
const manrope = Manrope({ variable: '--font-manrope', subsets: ['latin'], preload: false })

export const metadata: Metadata = {
  title: { default: 'FreeHit: live cricket, zero ads', template: '%s · FreeHit' },
  description: 'Every ball. Zero ads. Fast, ad-free live scores for international cricket.',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: STYLES[DEFAULT_STYLE].theme,
}

export default function RootLayout({ children, header }: LayoutProps<'/'>) {
  const fonts = [inter, mono, serif, unbounded, manrope].map((f) => f.variable).join(' ')
  return (
    <html
      lang="en"
      data-style={DEFAULT_STYLE}
      className={`${fonts} antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: STYLE_BOOT_SCRIPT }} />
      </head>
      <body className="min-h-dvh">
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[200] focus:rounded-lg focus:bg-ac focus:px-4 focus:py-2 focus:text-act"
        >
          Skip to content
        </a>
        <header className="topbar">
          <div className="wrap flex h-full items-center gap-3">
            <div className="flex min-w-0 flex-1 items-center lg:flex-none">{header}</div>
            <TopNav />
            <div className="flex flex-none justify-end lg:w-[180px]">
              <StyleButton />
            </div>
          </div>
        </header>
        <div id="content" style={{ paddingBottom: 'var(--nav-space)' }}>
          <Providers>{children}</Providers>
        </div>
        <BottomNav />
        <StyleSweep />
        <Toaster />
      </body>
    </html>
  )
}
