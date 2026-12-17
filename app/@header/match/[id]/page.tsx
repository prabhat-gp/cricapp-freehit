import { MatchHeader } from '@/components/shell/MatchHeader'
import { getMatchIds } from '@/lib/data'

export async function generateStaticParams() {
  return (await getMatchIds()).map((id) => ({ id }))
}

export default async function Page({ params }: PageProps<'/match/[id]'>) {
  return <MatchHeader id={(await params).id} />
}
