export const STYLE_KEYS = ['floodlights', 'classic', 'pulse'] as const
export type StyleKey = (typeof STYLE_KEYS)[number]
export const DEFAULT_STYLE: StyleKey = 'floodlights'
export const STYLE_COOKIE = 'fh-style'

export const STYLES: Record<
  StyleKey,
  { label: string; desc: string; bg: string; ac: string; tx: string; theme: string }
> = {
  floodlights: {
    label: 'Floodlights',
    desc: 'Black and neon. Clean and fast.',
    bg: '#0A0C10',
    ac: '#C6F432',
    tx: '#F2F4F7',
    theme: '#0A0C10',
  },
  classic: {
    label: 'Classic',
    desc: 'Test-match whites. Black ink, calm.',
    bg: '#FFFFFF',
    ac: '#111111',
    tx: '#111111',
    theme: '#FFFFFF',
  },
  pulse: {
    label: 'Pulse',
    desc: 'Springy, animated, every tap reacts.',
    bg: '#0B0B10',
    ac: '#FF5B3A',
    tx: '#F5F5FA',
    theme: '#0B0B10',
  },
}

export function isStyleKey(v: unknown): v is StyleKey {
  return typeof v === 'string' && (STYLE_KEYS as readonly string[]).includes(v)
}

/**
 * Runs inline in <head> before first paint: reads the style cookie and sets
 * <html data-style> and the browser theme colour, so there is never a flash.
 */
export const STYLE_BOOT_SCRIPT = `(function(){try{var m=document.cookie.match(/(?:^|; )${STYLE_COOKIE}=(\\w+)/);var k=m&&m[1];var t=${JSON.stringify(
  Object.fromEntries(STYLE_KEYS.map((k) => [k, STYLES[k].theme])),
)};if(k&&t[k]){document.documentElement.setAttribute('data-style',k);var e=document.querySelector('meta[name="theme-color"]');if(e)e.setAttribute('content',t[k]);}}catch(e){}})();`
