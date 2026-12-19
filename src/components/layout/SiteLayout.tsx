import { Link, Outlet } from 'react-router-dom'
import { ShoppingBag } from 'lucide-react'
import { useCart } from '../../context/CartContext'

function SiteLayout() {
  const { itemCount } = useCart()

  return (
    <div className="min-h-screen">
      <header className="site-header">
        <div className="site-header__inner">
          <Link className="wordmark" to="/" aria-label="The Brew Room home">
            the brew room<span>.</span>
          </Link>

          <nav className="main-nav" aria-label="Main navigation">
            <Link to="/">Home</Link>
            <a href="/#our-story">Our story</a>
          </nav>

          <Link
            className="bag-link"
            to="/bag"
            aria-label={`Shopping bag, ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`}
          >
            <ShoppingBag aria-hidden="true" size={21} strokeWidth={1.6} />
            <span className="bag-count" aria-live="polite">
              {itemCount}
            </span>
          </Link>
        </div>
      </header>

      <Outlet />
    </div>
  )
}

export default SiteLayout
