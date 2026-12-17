import { MatchHeader } from '@/components/shell/MatchHeader'

export default function Page({ params }: PageProps<'/match/[id]'>) {
  return <MatchHeader params={params} />
}
