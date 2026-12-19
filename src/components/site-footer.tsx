const currentYear = new Date().getFullYear()

export function SiteFooter() {
  return (
    <footer className="border-t border-hairline">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between px-6 py-4 font-mono text-xs text-ash">
        <span>© {currentYear} Engineering Madness</span>
        <span>Built with React</span>
      </div>
    </footer>
  )
}
