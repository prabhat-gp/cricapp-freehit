import { MatchHeader } from '@/components/shell/MatchHeader'

export default function Page({ params }: PageProps<'/match/[id]/info'>) {
  return <MatchHeader params={params} />
}
