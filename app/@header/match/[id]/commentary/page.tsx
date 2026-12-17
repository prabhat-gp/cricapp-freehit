import { MatchHeader } from '@/components/shell/MatchHeader'

export default function Page({ params }: PageProps<'/match/[id]/commentary'>) {
  return <MatchHeader params={params} />
}
