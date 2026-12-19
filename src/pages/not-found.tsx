import { Link } from 'wouter'

export function NotFound() {
  return (
    <main
      id="main"
      className="mx-auto flex min-h-[60svh] max-w-3xl flex-col justify-center px-6 py-24"
    >
      <p className="font-mono text-xs text-mute">404</p>
      <h1 className="mt-4 font-display text-[clamp(2.5rem,7vw,4.5rem)] leading-[1.0] tracking-[-0.04em] text-foreground">
        That page isn&apos;t here.
      </h1>
      <p className="mt-4 max-w-lg text-base leading-7 text-charcoal">
        The link may be old, or the post may have moved.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex h-11 w-fit items-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-surface-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:h-9"
      >
        Back home
      </Link>
    </main>
  )
}
