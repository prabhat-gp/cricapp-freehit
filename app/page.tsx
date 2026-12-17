import { Suspense } from 'react'
import { HomeFeed } from '@/components/cards/HomeFeed'
import { HomeSkeleton } from '@/components/ui/Skeleton'
import { getHome } from '@/lib/data'

async function HomeData() {
  const initial = await getHome()
  return <HomeFeed initial={initial} />
}

export default function Home() {
  return (
    <main className="wrap pt-4 lg:pt-8">
      <h1 className="sr-only">Live cricket scores</h1>
      <Suspense fallback={<HomeSkeleton />}>
        <HomeData />
      </Suspense>
    </main>
  )
}
