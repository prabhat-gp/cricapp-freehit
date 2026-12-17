import { getHome } from '@/lib/data'

export async function GET() {
  try {
    const data = await getHome()
    return Response.json(data, {
      headers: { 'Cache-Control': 'public, s-maxage=5, stale-while-revalidate=60' },
    })
  } catch {
    return Response.json({ error: 'unavailable' }, { status: 503 })
  }
}
