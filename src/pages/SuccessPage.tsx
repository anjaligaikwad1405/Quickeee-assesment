import { useState } from 'react'
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Circle,
  Copy,
  PackageCheck,
  Coffee,
} from 'lucide-react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { formatAddressLines, formatDate, formatOrderDate } from '../utils/checkout'
import { formatPrice } from '../utils/pricing'

function SuccessPage() {
  const { latestOrder, clearCart, removeCoupon } = useCart()
  const navigate = useNavigate()
  const [copyMessage, setCopyMessage] = useState('')

  if (!latestOrder) {
    return (
      <Navigate
        to="/bag"
        replace
        state={{ message: 'There is no completed order to view yet.' }}
      />
    )
  }

  const isCod = latestOrder.payment.method === 'cod'
  const addressLines = formatAddressLines(latestOrder.address)
  const paymentMethodName = {
    upi: 'UPI',
    card: 'Credit / Debit Card',
    netbanking: 'Net Banking',
    cod: 'Cash on Delivery',
  }[latestOrder.payment.method]

  async function copyOrderId() {
    const orderId = latestOrder?.id
    if (!orderId) return
    try {
      await navigator.clipboard.writeText(orderId)
      setCopyMessage('Order ID copied.')
    } catch (error) {
      console.error('Unable to copy the order ID.', error)
      setCopyMessage('Copy was unavailable. You can select the order ID above.')
    }
  }

  function continueShopping() {
    clearCart()
    removeCoupon()
    navigate('/shop', { replace: true })
  }

  return (
    <main className="success-page">
      <section className="success-hero" aria-labelledby="success-heading">
        <div className="success-decoration success-decoration--left" aria-hidden="true">
          <Coffee size={29} strokeWidth={1.2} />
        </div>
        <div className="success-decoration success-decoration--right" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div className="success-check" aria-hidden="true">
          <Check size={34} strokeWidth={1.7} />
        </div>
        <p className="eyebrow">
          {isCod
            ? 'ORDER CONFIRMED'
            : 'ORDER CONFIRMED · PAYMENT SIMULATED SUCCESSFULLY'}
        </p>
        <h1 id="success-heading">
          {isCod ? 'Your order is confirmed!' : 'Your brew is on its way!'}
        </h1>
        <p className="success-hero__copy">
          {isCod
            ? 'Thank you for choosing THE BREW ROOM. Get ready for something wonderful.'
            : 'Thank you for choosing THE BREW ROOM. We’ve got your little moments of happiness covered.'}
        </p>
        <div className="success-status">
          <CheckCircle2 aria-hidden="true" size={16} />
          <span>{latestOrder.payment.status}</span>
        </div>
      </section>

      <section className="success-delivery" aria-labelledby="delivery-heading">
        <div className="success-delivery__intro">
          <PackageCheck aria-hidden="true" size={21} />
          <div>
            <p className="eyebrow">A LITTLE SOMETHING TO LOOK FORWARD TO</p>
            <h2 id="delivery-heading">
              Your brew should reach you in 3–5 business days.
            </h2>
            <p>
              Estimated arrival:{' '}
              <strong>
                {formatDate(latestOrder.estimatedDelivery.start)} –{' '}
                {formatDate(latestOrder.estimatedDelivery.end)}
              </strong>
            </p>
            <span className="success-delivery__disclaimer">
              An estimate for our mock store, not live courier tracking.
            </span>
          </div>
        </div>
        <ol className="delivery-timeline" aria-label="Order delivery progress">
          <li className="delivery-timeline__step delivery-timeline__step--complete">
            <span className="delivery-timeline__icon">
              <Check aria-hidden="true" size={14} />
            </span>
            <span>Order confirmed</span>
          </li>
          <li className="delivery-timeline__step">
            <span className="delivery-timeline__icon">
              <Circle aria-hidden="true" size={13} />
            </span>
            <span>Preparing your brew</span>
          </li>
          <li className="delivery-timeline__step">
            <span className="delivery-timeline__icon">
              <Circle aria-hidden="true" size={13} />
            </span>
            <span>Out for delivery</span>
          </li>
          <li className="delivery-timeline__step">
            <span className="delivery-timeline__icon">
              <Circle aria-hidden="true" size={13} />
            </span>
            <span>Delivered</span>
          </li>
        </ol>
      </section>

      <div className="success-details-layout">
        <section className="success-card success-order-card" aria-labelledby="order-details-heading">
          <div className="success-card__heading">
            <div>
              <p className="eyebrow">YOUR LITTLE COLLECTION</p>
              <h2 id="order-details-heading">Order details</h2>
            </div>
            <span className="success-order-badge">Confirmed</span>
          </div>

          <div className="success-order-meta">
            <div>
              <span>Order ID</span>
              <strong className="success-order-id">{latestOrder.id}</strong>
              <button
                type="button"
                className="copy-order-button"
                onClick={() => void copyOrderId()}
              >
                <Copy aria-hidden="true" size={14} /> Copy Order ID
              </button>
              {copyMessage && (
                <span className="copy-order-message" role="status" aria-live="polite">
                  {copyMessage}
                </span>
              )}
            </div>
            <div>
              <span>Order placed</span>
              <strong>{formatOrderDate(latestOrder.createdAt)}</strong>
            </div>
          </div>

          <div className="success-items" aria-label="Ordered products">
            {latestOrder.items.map((item) => (
              <article
                className="success-item"
                key={`${item.productId}-${item.selectedWeight}`}
              >
                <img src={item.productImage} alt={item.productImageAlt} />
                <div>
                  <h3>{item.productName}</h3>
                  <p>
                    {item.selectedWeight} · Qty {item.quantity}
                  </p>
                  <span>{formatPrice(item.unitPrice)} each</span>
                </div>
                <strong>{formatPrice(item.lineTotal)}</strong>
              </article>
            ))}
          </div>

          <dl className="success-totals">
            <div>
              <dt>Total MRP</dt>
              <dd>{formatPrice(latestOrder.totals.totalMRP)}</dd>
            </div>
            <div>
              <dt>Product discounts</dt>
              <dd>− {formatPrice(latestOrder.totals.productDiscount)}</dd>
            </div>
            {latestOrder.couponCode && (
              <div>
                <dt>Coupon · {latestOrder.couponCode}</dt>
                <dd>− {formatPrice(latestOrder.totals.couponDiscount)}</dd>
              </div>
            )}
            <div>
              <dt>Delivery fee</dt>
              <dd>{formatPrice(latestOrder.totals.deliveryFee)}</dd>
            </div>
            <div className="success-totals__final">
              <dt>{isCod ? 'Total payable' : 'Final total (simulated)'}</dt>
              <dd>{formatPrice(latestOrder.totals.totalPayable)}</dd>
            </div>
          </dl>
        </section>

        <aside className="success-side-column">
          <section className="success-card success-info-card" aria-labelledby="confirmation-heading">
            <p className="eyebrow">ORDER INFORMATION</p>
            <h2 id="confirmation-heading">A lovely choice.</h2>
            <dl className="success-info-list">
              <div>
                <dt>Order status</dt>
                <dd>Order confirmed</dd>
              </div>
              <div>
                <dt>Payment method</dt>
                <dd>{paymentMethodName}</dd>
              </div>
              {latestOrder.payment.network && (
                <div>
                  <dt>Card network</dt>
                  <dd>{latestOrder.payment.network}</dd>
                </div>
              )}
              {latestOrder.payment.method === 'upi' && (
                <div>
                  <dt>UPI option</dt>
                  <dd>{latestOrder.payment.label.replace(' · UPI', '')}</dd>
                </div>
              )}
              {latestOrder.payment.method === 'netbanking' && (
                <div>
                  <dt>Selected bank</dt>
                  <dd>{latestOrder.payment.label}</dd>
                </div>
              )}
              <div>
                <dt>Payment status</dt>
                <dd>{latestOrder.payment.status}</dd>
              </div>
            </dl>
            <div className="success-address">
              <span>Delivering to</span>
              <strong>{latestOrder.address.fullName}</strong>
              <span>{latestOrder.address.phone}</span>
              {addressLines.map((line) => (
                <span key={line}>{line}</span>
              ))}
              <span className="success-address__type">
                {latestOrder.address.type} address
              </span>
            </div>
          </section>

          <section className="success-next-step">
            <p className="eyebrow">A FRESH PAGE, A FRESH BREW</p>
            <h2>There&apos;s always another little moment to enjoy.</h2>
            <button
              className="success-continue-button"
              type="button"
              onClick={continueShopping}
            >
              Continue Shopping <ArrowRight aria-hidden="true" size={17} />
            </button>
          </section>
        </aside>
      </div>
    </main>
  )
}

export default SuccessPage
