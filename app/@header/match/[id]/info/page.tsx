import { MatchHeader } from '@/components/shell/MatchHeader'

export default async function Page({ params }: PageProps<'/match/[id]/info'>) {
  return <MatchHeader id={(await params).id} />
}
