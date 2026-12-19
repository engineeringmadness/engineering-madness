import { useEffect } from 'react'
import { Route, Switch, useLocation } from 'wouter'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { Home } from '@/pages/home'
import { NotFound } from '@/pages/not-found'
import { PostPage } from '@/pages/post'

function ScrollToTop() {
  const [location] = useLocation()

  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (id) {
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView())
      return
    }
    window.scrollTo(0, 0)
  }, [location])

  return null
}

export default function App() {
  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />
      <ScrollToTop />

      <div className="flex-1">
        <Switch>
          <Route path="/">
            <Home />
          </Route>
          <Route path="/posts/:slug">
            <PostPage />
          </Route>
          <Route>
            <NotFound />
          </Route>
        </Switch>
      </div>

      <SiteFooter />
    </div>
  )
}
