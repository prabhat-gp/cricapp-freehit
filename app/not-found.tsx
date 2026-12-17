import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="wrap grid min-h-[60dvh] place-items-center text-center">
      <div>
        <p className="num text-5xl font-bold text-aci">404</p>
        <h1 className="mt-2 text-xl">Not found</h1>
        <p className="mt-1 text-sm text-mu">That match or page doesn’t exist.</p>
        <Link href="/" className="chip tap mt-5">
          Back to live scores
        </Link>
      </div>
    </main>
  )
}
