import { MatchHeader } from '@/components/shell/MatchHeader'

export default function Page({ params }: PageProps<'/match/[id]/scorecard'>) {
  return <MatchHeader params={params} />
}
