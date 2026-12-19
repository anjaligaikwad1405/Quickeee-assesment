import { useMemo, useState, type FormEvent } from 'react'
import { ArrowRight, Check, Copy, Ticket } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { coupons } from '../data/coupons'
import { getCouponAvailability, isCouponExpired, toAppliedCoupon } from '../utils/coupons'
import { calculateOrderSummary, formatPrice } from '../utils/pricing'
import type { Coupon } from '../types/coupon'

function formatExpiry(date: string) {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${date}T12:00:00`))
}

function CouponsPage() {
  const { items, appliedCoupon, applyCoupon, removeCoupon } = useCart()
  const navigate = useNavigate()
  const [couponCode, setCouponCode] = useState('')
  const [formMessage, setFormMessage] = useState('')
  const [formError, setFormError] = useState(false)
  const [copiedCode, setCopiedCode] = useState('')
  const [copyErrorCode, setCopyErrorCode] = useState('')
  const orderSummary = calculateOrderSummary(items, null)
  const subtotal = orderSummary.productSubtotal
  const hasItems = items.length > 0
  const activeSavings = appliedCoupon
    ? calculateOrderSummary(items, appliedCoupon).couponDiscount
    : 0

  const availableOffers = useMemo(
    () =>
      coupons.flatMap((coupon) => {
        const availability = getCouponAvailability(coupon, subtotal, hasItems)
        return availability.status === 'available'
          ? [{ coupon, saving: availability.saving }]
          : []
      }),
    [subtotal, hasItems],
  )

  const recommendedOffer = availableOffers.reduce<
    { coupon: Coupon; saving: number } | undefined
  >(
    (best, offer) => (!best || offer.saving > best.saving ? offer : best),
    undefined,
  )

  function applyOffer(coupon: Coupon) {
    const availability = getCouponAvailability(coupon, subtotal, hasItems)
    if (availability.status !== 'available') return

    applyCoupon(toAppliedCoupon(coupon, subtotal))
    navigate('/bag')
  }

  function validateAndApply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const normalizedCode = couponCode.trim().toUpperCase()
    setFormError(true)
    setFormMessage('')

    if (!normalizedCode) {
      setFormMessage('Enter a coupon code to continue.')
      return
    }

    const coupon = coupons.find((offer) => offer.code === normalizedCode)
    if (!coupon) {
      setFormMessage('We could not find that code. Check it and try again.')
      return
    }
    if (isCouponExpired(coupon)) {
      setFormMessage(
        `This coupon expired on ${formatExpiry(coupon.expiresAt)}.`,
      )
      return
    }
    if (!hasItems) {
      setFormMessage('Add products to your bag before applying an offer.')
      return
    }
    if (subtotal < coupon.minimumOrder) {
      setFormMessage(
        `Add ${formatPrice(coupon.minimumOrder - subtotal)} more to unlock this offer.`,
      )
      return
    }

    applyCoupon(toAppliedCoupon(coupon, subtotal))
    navigate('/bag')
  }

  function clearCode() {
    setCouponCode('')
    setFormMessage('')
    setFormError(false)
  }

  async function copyCode(code: string) {
    setCopiedCode('')
    setCopyErrorCode('')
    try {
      await navigator.clipboard.writeText(code)
      setCopiedCode(code)
    } catch (error) {
      console.error('Unable to copy the coupon code.', error)
      setCopyErrorCode(code)
    }
  }

  return (
    <main className="coupons-page">
      <section className="coupons-intro" aria-labelledby="coupons-heading">
        <p className="eyebrow">A little something extra</p>
        <h1 id="coupons-heading">A little extra <em>happiness.</em></h1>
        <p>
          Your favourite brews deserve a little treat. Discover offers made for
          your next cup.
        </p>
        <div className="coupon-bag-total" aria-live="polite">
          Your current bag: <strong>{formatPrice(subtotal)}</strong>
          <span>Eligible merchandise subtotal</span>
        </div>
        <p className="coupon-demo-note">Fictional demonstration offers — not real promotions.</p>
      </section>

      <section className="made-for-bag" aria-labelledby="recommendation-heading">
        <div className="coupon-section-heading">
          <p className="eyebrow">A thoughtful pick</p>
          <h2 id="recommendation-heading">Made for your bag</h2>
        </div>

        {!hasItems ? (
          <div className="no-recommendation">
            <p>Add a product to your bag to find the offer that saves you most.</p>
          </div>
        ) : recommendedOffer ? (
          <article className="coupon-recommendation">
            <span className="best-match-badge">Best match for your bag</span>
            <div className="coupon-recommendation__offer">
              <Ticket aria-hidden="true" size={24} strokeWidth={1.5} />
              <div>
                <p>{recommendedOffer.coupon.code}</p>
                <h3>{recommendedOffer.coupon.offerLabel}</h3>
                <span>Your saving: {formatPrice(recommendedOffer.saving)}</span>
              </div>
            </div>
            <p className="coupon-recommendation__description">
              {recommendedOffer.coupon.description}
            </p>
            <button
              type="button"
              className="coupon-apply-button"
              onClick={() => applyOffer(recommendedOffer.coupon)}
            >
              {appliedCoupon?.code === recommendedOffer.coupon.code
                ? 'Already Applied'
                : appliedCoupon
                  ? 'Replace Coupon'
                  : 'Apply Offer'}
              <ArrowRight aria-hidden="true" size={16} />
            </button>
          </article>
        ) : (
          <div className="no-recommendation">
            <p>There isn&apos;t an eligible offer just yet. A little more in your bag may unlock one.</p>
          </div>
        )}
      </section>

      {appliedCoupon && (
        <section className="active-coupon-notice" aria-label="Currently applied coupon">
          <div>
            <Check aria-hidden="true" size={17} />
            <p>
              <strong>{appliedCoupon.code}</strong> is currently applied
              <span>
                {formatPrice(activeSavings)} savings on your current bag. Applying
                another offer will replace it.
              </span>
            </p>
          </div>
          <button type="button" onClick={removeCoupon}>
            Remove coupon
          </button>
        </section>
      )}

      <section className="coupon-catalogue" aria-labelledby="offers-heading">
        <div className="coupon-section-heading coupon-catalogue__heading">
          <div>
            <p className="eyebrow">A few lovely ways to save</p>
            <h2 id="offers-heading">Offers for your next cup</h2>
          </div>
          <span>{coupons.length} little treats</span>
        </div>

        <div className="coupon-grid">
          {coupons.map((coupon) => {
            const availability = getCouponAvailability(coupon, subtotal, hasItems)
            const isApplied = appliedCoupon?.code === coupon.code
            const progress =
              availability.status === 'minimum'
                ? Math.min((subtotal / coupon.minimumOrder) * 100, 100)
                : hasItems
                  ? 100
                  : 0

            return (
              <article
                className={`offer-card${availability.status === 'expired' ? ' offer-card--expired' : ''}`}
                key={coupon.id}
              >
                <div className="offer-card__top">
                  <span className="offer-card__type">THE BREW ROOM · LITTLE TREAT</span>
                  <span
                    className={`offer-status offer-status--${availability.status}`}
                  >
                    {availability.status === 'available'
                      ? 'Available'
                      : availability.status === 'expired'
                        ? 'Expired'
                        : 'Unavailable'}
                  </span>
                </div>

                <div className="offer-card__main">
                  <p className="offer-card__amount">{coupon.offerLabel}</p>
                  {coupon.maximumDiscount && (
                    <p className="offer-card__cap">
                      Up to {formatPrice(coupon.maximumDiscount)} off
                    </p>
                  )}
                  <p className="offer-card__description">{coupon.description}</p>
                </div>

                <div className="offer-perforation" aria-hidden="true">
                  <span />
                </div>

                <div className="offer-card__terms">
                  <div className="offer-code-row">
                    <span className="offer-code">{coupon.code}</span>
                    <button
                      type="button"
                      className="copy-code-button"
                      aria-label={`Copy coupon code ${coupon.code}`}
                      onClick={() => void copyCode(coupon.code)}
                    >
                      {copiedCode === coupon.code ? (
                        <Check aria-hidden="true" size={14} />
                      ) : (
                        <Copy aria-hidden="true" size={14} />
                      )}
                      {copiedCode === coupon.code ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  {copiedCode === coupon.code && (
                    <p className="copy-feedback" role="status">
                      {coupon.code} copied to clipboard.
                    </p>
                  )}
                  {copyErrorCode === coupon.code && (
                    <p className="copy-feedback copy-feedback--error" role="status">
                      Copy is unavailable. You can select the code instead.
                    </p>
                  )}
                  <p>
                    Minimum order <strong>{formatPrice(coupon.minimumOrder)}</strong>
                  </p>
                  <p>
                    Expires <strong>{formatExpiry(coupon.expiresAt)}</strong>
                  </p>

                  {availability.status === 'available' && (
                    <p className="offer-saving">
                      Your saving: {formatPrice(availability.saving)}
                    </p>
                  )}

                  {availability.status === 'minimum' && (
                    <div className="offer-progress">
                      <p>
                        Add {formatPrice(availability.amountRemaining)} more to unlock this offer.
                      </p>
                      <div
                        className="offer-progress__track"
                        role="progressbar"
                        aria-label={`Progress to ${coupon.code} minimum order`}
                        aria-valuemin={0}
                        aria-valuemax={coupon.minimumOrder}
                        aria-valuenow={Math.min(subtotal, coupon.minimumOrder)}
                      >
                        <span style={{ width: `${progress}%` }} />
                      </div>
                      <span>
                        You&apos;re {formatPrice(availability.amountRemaining)} away from unlocking this offer.
                      </span>
                    </div>
                  )}

                  {availability.status === 'empty' && (
                    <p className="offer-unavailable">
                      Add products to your bag to check eligibility.
                    </p>
                  )}

                  {availability.status === 'expired' && (
                    <p className="offer-unavailable">
                      This offer expired on {formatExpiry(coupon.expiresAt)}.
                    </p>
                  )}

                  <button
                    type="button"
                    className="coupon-apply-button offer-apply-button"
                    disabled={availability.status !== 'available' || isApplied}
                    onClick={() => applyOffer(coupon)}
                  >
                    {isApplied
                      ? 'Applied'
                      : availability.status === 'available'
                        ? appliedCoupon
                          ? 'Replace Coupon'
                          : 'Apply'
                        : availability.status === 'expired'
                          ? 'Expired'
                          : 'Unavailable'}
                    {!isApplied && availability.status === 'available' && (
                      <ArrowRight aria-hidden="true" size={15} />
                    )}
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      <section className="manual-coupon" aria-labelledby="manual-coupon-heading">
        <div className="manual-coupon__intro">
          <p className="eyebrow">One tucked away just for you?</p>
          <h2 id="manual-coupon-heading">Have a code?</h2>
          <p>Enter your coupon code and unlock your little treat.</p>
        </div>
        <form className="coupon-code-form" onSubmit={validateAndApply} noValidate>
          <label className="sr-only" htmlFor="coupon-code">
            Coupon code
          </label>
          <div className="coupon-code-form__controls">
            <input
              id="coupon-code"
              name="couponCode"
              type="text"
              autoComplete="off"
              value={couponCode}
              onChange={(event) => {
                setCouponCode(event.target.value)
                if (formMessage) {
                  setFormMessage('')
                  setFormError(false)
                }
              }}
              placeholder="Enter your code"
              aria-describedby={formMessage ? 'coupon-form-message' : undefined}
              aria-invalid={formError}
            />
            {couponCode && (
              <button type="button" className="clear-code-button" onClick={clearCode}>
                Clear
              </button>
            )}
            <button type="submit" className="coupon-apply-button">
              Apply code <ArrowRight aria-hidden="true" size={15} />
            </button>
          </div>
          {formMessage && (
            <p
              id="coupon-form-message"
              className={`coupon-form-message${formError ? ' coupon-form-message--error' : ''}`}
              role={formError ? 'alert' : 'status'}
            >
              {formMessage}
            </p>
          )}
        </form>
      </section>

      {!hasItems && (
        <section className="coupon-empty-state" aria-labelledby="empty-offers-heading">
          <p className="eyebrow">A fresh start</p>
          <h2 id="empty-offers-heading">A good brew makes everything better.</h2>
          <p>Add something lovely to your bag and come back to discover your offers.</p>
          <Link className="primary-button bag-empty-button" to="/shop">
            Explore our collection
          </Link>
        </section>
      )}
    </main>
  )
}

export default CouponsPage
