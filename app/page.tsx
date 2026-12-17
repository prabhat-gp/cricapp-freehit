import { HomeFeed } from '@/components/cards/HomeFeed'
import { getHome } from '@/lib/data'

export default async function Home() {
  const { live, upcoming, results } = await getHome()
  return (
    <main className="wrap pt-4 lg:pt-8">
      <h1 className="sr-only">Live cricket scores</h1>
      <HomeFeed live={live} upcoming={upcoming} results={results} />
    </main>
  )
}
