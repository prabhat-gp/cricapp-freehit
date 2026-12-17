import { MatchHeader } from '@/components/shell/MatchHeader'

export default async function Page({ params }: PageProps<'/match/[id]/scorecard'>) {
  return <MatchHeader id={(await params).id} />
}
