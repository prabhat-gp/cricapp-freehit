import { getMatch } from '@/lib/data'

const CDN = { live: 3, upcoming: 60, complete: 3600 } as const

export async function GET(_req: Request, { params }: RouteContext<'/api/match/[id]'>) {
  const { id } = await params
  try {
    const m = await getMatch(id)
    if (!m) return Response.json({ error: 'not found' }, { status: 404 })
    return Response.json(m, {
      headers: { 'Cache-Control': `public, s-maxage=${CDN[m.state]}, stale-while-revalidate=60` },
    })
  } catch {
    return Response.json({ error: 'unavailable' }, { status: 503 })
  }
}
