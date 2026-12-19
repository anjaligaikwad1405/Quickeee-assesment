import { Link } from 'react-router-dom'
import { Minus, Plus, Trash2 } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { products } from '../data/products'
import { calculateOrderSummary, formatPrice } from '../utils/pricing'

function BagPage() {
  const {
    items,
    appliedCoupon,
    increaseQuantity,
    decreaseQuantity,
    removeItem,
    changeVariant,
    removeCoupon,
  } = useCart()
  const summary = calculateOrderSummary(items, appliedCoupon)
  const itemCount = items.reduce((count, item) => count + item.quantity, 0)

  if (items.length === 0) {
    return (
      <main className="bag-empty-page">
        <div className="bag-empty-image" role="img" aria-label="Coffee beans and a fresh cup of coffee" />
        <div className="bag-empty-copy">
          <p className="eyebrow">A fresh start</p>
          <h1>Your bag is feeling a little lonely.</h1>
          <p>There is a perfect brew waiting to find its way to you.</p>
          <Link className="primary-button bag-empty-button" to="/shop">
            Continue Shopping
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="bag-page">
      <section className="bag-intro" aria-labelledby="bag-heading">
        <p className="eyebrow">Your choices, gathered</p>
        <h1 id="bag-heading">Your little <em>collection.</em></h1>
        <p>Almost time to enjoy something wonderful.</p>
        <span className="catalog-count" aria-live="polite">
          {itemCount} {itemCount === 1 ? 'item' : 'items'} in your bag
        </span>
      </section>

      <div className="bag-layout">
        <section className="bag-items" aria-label="Items in your shopping bag">
          {items.map((item) => {
            const product = products.find((entry) => entry.id === item.productId)
            const variant = product?.variants.find(
              (entry) => entry.weight === item.selectedWeight,
            )

            if (!product || !variant) {
              return (
                <article className="bag-item bag-item--unavailable" key={`${item.productId}-${item.selectedWeight}`}>
                  <p>This saved item is no longer available.</p>
                  <button
                    type="button"
                    className="remove-item-button"
                    aria-label={`Remove unavailable ${item.productName}`}
                    onClick={() => removeItem(item.productId, item.selectedWeight)}
                  >
                    <Trash2 aria-hidden="true" size={15} /> Remove
                  </button>
                </article>
              )
            }

            return (
              <article
                className="bag-item"
                key={`${item.productId}-${item.selectedWeight}`}
              >
                <img
                  className="bag-item__image"
                  src={product.image}
                  alt={product.imageAlt}
                />
                <div className="bag-item__details">
                  <p className="product-brand">{product.brand}</p>
                  <h2>{product.name}</h2>
                  <p className="bag-item__description">{product.description}</p>
                  <label className="bag-variant-label" htmlFor={`variant-${product.id}`}>
                    Pack size
                  </label>
                  <select
                    id={`variant-${product.id}`}
                    className="bag-variant-select"
                    value={item.selectedWeight}
                    onChange={(event) => {
                      const nextVariant = product.variants.find(
                        (entry) => entry.weight === event.target.value,
                      )
                      if (nextVariant) {
                        changeVariant(product.id, item.selectedWeight, nextVariant)
                      }
                    }}
                  >
                    {product.variants.map((option) => (
                      <option key={option.weight} value={option.weight}>
                        {option.weight} — {formatPrice(option.price)}
                      </option>
                    ))}
                  </select>

                  <div className="bag-item__actions">
                    <div className="quantity-control">
                      <button
                        type="button"
                        aria-label={`Decrease ${product.name} quantity`}
                        onClick={() => decreaseQuantity(product.id, item.selectedWeight)}
                      >
                        <Minus aria-hidden="true" size={14} />
                      </button>
                      <span aria-label={`Quantity ${item.quantity}`}>{item.quantity}</span>
                      <button
                        type="button"
                        aria-label={`Increase ${product.name} quantity`}
                        onClick={() => increaseQuantity(product.id, item.selectedWeight)}
                      >
                        <Plus aria-hidden="true" size={14} />
                      </button>
                    </div>
                    <button
                      type="button"
                      className="remove-item-button"
                      aria-label={`Remove ${product.name}, ${item.selectedWeight}`}
                      onClick={() => removeItem(product.id, item.selectedWeight)}
                    >
                      <Trash2 aria-hidden="true" size={14} /> Remove
                    </button>
                  </div>
                </div>

                <div className="bag-item__price">
                  <span>{formatPrice(variant.price)} each</span>
                  <strong>{formatPrice(variant.price * item.quantity)}</strong>
                </div>
              </article>
            )
          })}
          <Link className="bag-continue-link" to="/shop">
            Continue browsing
          </Link>
        </section>

        <aside className="bag-aside" aria-label="Order summary and coupons">
          <section className="order-summary" aria-labelledby="summary-heading">
            <h2 id="summary-heading">A little order summary</h2>

            <div className="delivery-progress">
              {summary.qualifiesForFreeDelivery ? (
                <p className="delivery-message">Lovely! Your delivery is on us.</p>
              ) : (
                <p className="delivery-message">
                  You&apos;re only {formatPrice(summary.amountToFreeDelivery)} away from free delivery!
                </p>
              )}
              <div
                className="delivery-progress__track"
                role="progressbar"
                aria-label="Progress toward free delivery"
                aria-valuemin={0}
                aria-valuemax={1000}
                aria-valuenow={Math.min(summary.productSubtotal, 1000)}
              >
                <span
                  style={{
                    width: `${Math.min((summary.productSubtotal / 1000) * 100, 100)}%`,
                  }}
                />
              </div>
              <p className="delivery-progress__caption">
                Free delivery on orders above {formatPrice(999)}
              </p>
            </div>

            <dl className="summary-lines">
              <div>
                <dt>Total MRP</dt>
                <dd>{formatPrice(summary.totalMRP)}</dd>
              </div>
              <div>
                <dt>Product discount</dt>
                <dd className="summary-saving">− {formatPrice(summary.productDiscount)}</dd>
              </div>
              <div>
                <dt>Coupon discount</dt>
                <dd className="summary-saving">− {formatPrice(summary.couponDiscount)}</dd>
              </div>
              <div>
                <dt>Delivery fee</dt>
                <dd>{formatPrice(summary.deliveryFee)}</dd>
              </div>
              <div className="summary-total">
                <dt>Total payable</dt>
                <dd>{formatPrice(summary.totalPayable)}</dd>
              </div>
            </dl>

            {appliedCoupon && (
              <div className="applied-coupon" role="status">
                <div>
                  <strong>{appliedCoupon.code}</strong>
                  <span>{formatPrice(summary.couponDiscount)} saved</span>
                </div>
                <button type="button" onClick={removeCoupon}>
                  Remove
                </button>
              </div>
            )}

            <Link
              className="checkout-button"
              to="/checkout"
              aria-label={`Proceed to checkout, total ${formatPrice(summary.totalPayable)}`}
            >
              Proceed to Checkout <span aria-hidden="true">→</span>
            </Link>
            <p className="summary-reassurance">A good choice, coming right up.</p>
          </section>

          <section className="coupon-prompt" aria-labelledby="coupon-heading">
            <p className="eyebrow">A little extra delight</p>
            <h2 id="coupon-heading">Have a little treat waiting for you?</h2>
            <p>Find a little extra saving for your next brew.</p>
            <Link to="/coupons">Explore Coupons <span aria-hidden="true">→</span></Link>
          </section>
        </aside>
      </div>
    </main>
  )
}

export default BagPage
