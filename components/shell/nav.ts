import { CalendarIcon, HomeIcon, TrophyIcon, UserIcon } from '@/components/ui/Icons'

export const NAV = [
  {
    href: '/',
    label: 'Home',
    Icon: HomeIcon,
    active: (p: string) => p === '/' || p.startsWith('/match'),
  },
  {
    href: '/fixtures',
    label: 'Fixtures',
    Icon: CalendarIcon,
    active: (p: string) => p.startsWith('/fixtures'),
  },
  {
    href: '/series',
    label: 'Series',
    Icon: TrophyIcon,
    active: (p: string) => p.startsWith('/series'),
  },
  { href: '/you', label: 'You', Icon: UserIcon, active: (p: string) => p.startsWith('/you') },
] as const
