import { Link, useLocation } from 'react-router-dom'

function ComingSoonPage() {
  const { pathname } = useLocation()
  const pageName = pathname === '/coupons' ? 'Coupons' : 'Checkout'

  return (
    <main className="placeholder-page">
      <p className="eyebrow">Coming soon</p>
      <h1>{pageName === 'Checkout' ? 'Checkout is brewing.' : 'Coupons are brewing.'}</h1>
      <p>We&apos;re getting this next step ready for you.</p>
      <Link className="text-link" to="/bag">
        Back to your bag
      </Link>
    </main>
  )
}

export default ComingSoonPage
