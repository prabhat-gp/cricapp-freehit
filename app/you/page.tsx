import type { Metadata } from 'next'
import { YouView } from '@/components/cards/YouView'

export const metadata: Metadata = { title: 'You' }

export default function YouPage() {
  return (
    <main className="wrap max-w-[960px] pt-4 lg:pt-8">
      <h1 className="mb-4 text-2xl lg:text-3xl">You</h1>
      <YouView />
    </main>
  )
}
