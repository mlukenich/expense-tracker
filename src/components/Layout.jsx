
import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import netlifyIdentity from "netlify-identity-widget"

export default function Layout({ children }) {
  const [user, setUser] = useState(null)

  useEffect(() => {
    netlifyIdentity.init()
    const currentUser = netlifyIdentity.currentUser()
    setUser(currentUser)

    netlifyIdentity.on("login", (user) => {
      setUser(user)
      netlifyIdentity.close()
    })
    netlifyIdentity.on("logout", () => setUser(null))

    return () => {
      netlifyIdentity.off("login")
      netlifyIdentity.off("logout")
    }
  }, [])

  const handleLogin = () => {
    netlifyIdentity.open()
  }

  const handleLogout = () => {
    netlifyIdentity.logout()
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans antialiased text-slate-900">
      <nav className="sticky top-0 z-50 w-full border-b bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/60">
        <div className="flex h-16 items-center px-4 container mx-auto">
          <Link to="/" className="mr-6 flex items-center space-x-2">
            <span className="font-bold text-xl tracking-tight text-primary">ExpenseTracker</span>
          </Link>
          <div className="flex items-center space-x-6 text-sm font-medium">
            <Link to="/" className="transition-colors hover:text-primary text-slate-600 hover:text-slate-900">Dashboard</Link>
            {user?.app_metadata?.roles?.includes('admin') && (
              <Link to="/admin" className="transition-colors hover:text-primary text-slate-600 hover:text-slate-900">Admin</Link>
            )}
          </div>
          <div className="ml-auto flex items-center space-x-4">
            {user ? (
              <div className="flex items-center gap-4">
                <div className="flex flex-col items-end hidden md:flex">
                  <span className="text-sm font-medium leading-none">{user.email}</span>
                  <span className="text-xs text-muted-foreground">User</span>
                </div>
                <Button variant="outline" size="sm" onClick={handleLogout} className="hover:bg-slate-100">Logout</Button>
              </div>
            ) : (
              <Button variant="default" size="sm" onClick={handleLogin} className="bg-primary hover:bg-primary/90 text-white shadow-sm">Login</Button>
            )}
          </div>
        </div>
      </nav>
      <main className="container mx-auto py-10 px-4 md:px-8 max-w-7xl">
        {children}
      </main>
    </div>
  )
}
