'use client'

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="wrap grid min-h-[60dvh] place-items-center text-center">
      <div>
        <h1 className="text-xl">Something went wrong</h1>
        <p className="mt-1 text-sm text-mu">
          We couldn’t load this page. Your scores will be back in a moment.
        </p>
        <button type="button" onClick={reset} className="chip tap mt-5">
          Try again
        </button>
      </div>
    </main>
  )
}
