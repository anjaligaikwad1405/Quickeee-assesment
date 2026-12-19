import { useMemo, useRef, useState, type FormEvent } from 'react'
import {
  ArrowLeft,
  Banknote,
  Briefcase,
  Check,
  CreditCard,
  Home,
  Landmark,
  LoaderCircle,
  MapPin,
  Smartphone,
} from 'lucide-react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { products } from '../data/products'
import type {
  AddressType,
  CompletedOrder,
  DeliveryAddress,
  PaymentMethod,
} from '../types/checkout'
import type { AddressErrors } from '../utils/checkout'
import {
  addBusinessDays,
  createOrderId,
  detectCardNetwork,
  validateAddress,
  validateCardExpiry,
  validateCardNumber,
} from '../utils/checkout'
import { calculateOrderSummary, formatPrice } from '../utils/pricing'

const addressFields: {
  key: keyof AddressErrors
  label: string
  autoComplete: string
  inputMode?: 'numeric' | 'tel' | 'text'
  maxLength?: number
}[] = [
  { key: 'fullName', label: 'Full name', autoComplete: 'name' },
  {
    key: 'phone',
    label: 'Phone number',
    autoComplete: 'tel-national',
    inputMode: 'tel',
    maxLength: 10,
  },
  {
    key: 'building',
    label: 'House number / building',
    autoComplete: 'address-line1',
  },
  {
    key: 'street',
    label: 'Street / area',
    autoComplete: 'address-line2',
  },
  { key: 'city', label: 'City', autoComplete: 'address-level2' },
  { key: 'state', label: 'State', autoComplete: 'address-level1' },
  {
    key: 'pinCode',
    label: 'Six-digit PIN code',
    autoComplete: 'postal-code',
    inputMode: 'numeric',
    maxLength: 6,
  },
]

const banks = [
  'State Bank of India',
  'HDFC Bank',
  'ICICI Bank',
  'Axis Bank',
  'Kotak Mahindra Bank',
  'Bank of Baroda',
  'Canara Bank',
  'Punjab National Bank',
  'Union Bank of India',
  'IDBI Bank',
  'Indian Bank',
  'Bank of India',
  'IndusInd Bank',
  'Yes Bank',
  'Federal Bank',
]

const emptyAddress: DeliveryAddress = {
  id: '',
  fullName: '',
  phone: '',
  building: '',
  street: '',
  city: '',
  state: '',
  pinCode: '',
  type: 'Home',
}

const initialCardFields = {
  cardholder: '',
  cardNumber: '',
  expiry: '',
  cvv: '',
}

function getAddressIcon(type: AddressType) {
  if (type === 'Home') return <Home aria-hidden="true" size={15} />
  if (type === 'Work') return <Briefcase aria-hidden="true" size={15} />
  return <MapPin aria-hidden="true" size={15} />
}

function createAddressId() {
  return `address-${window.crypto.randomUUID()}`
}

function formatCardNumber(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 19)
  return digits.match(/.{1,4}/g)?.join(' ') ?? ''
}

function formatExpiry(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 4)
  return digits.length > 2
    ? `${digits.slice(0, 2)}/${digits.slice(2)}`
    : digits
}

function CheckoutPage() {
  const {
    items,
    appliedCoupon,
    addresses,
    selectedAddressId,
    saveAddress,
    selectAddress,
    completeOrder,
  } = useCart()
  const navigate = useNavigate()
  const summary = calculateOrderSummary(items, appliedCoupon)
  const selectedAddress = addresses.find(
    (address) => address.id === selectedAddressId,
  )
  const selectedAddressErrors = selectedAddress
    ? validateAddress(selectedAddress)
    : { fullName: 'Choose a delivery address.' }
  const selectedAddressIsValid = Object.keys(selectedAddressErrors).length === 0

  const [addressDraft, setAddressDraft] = useState<DeliveryAddress | null>(null)
  const [addressErrors, setAddressErrors] = useState<AddressErrors>({})
  const [addressFormError, setAddressFormError] = useState('')
  const [selectedPayment, setSelectedPayment] = useState<PaymentMethod | null>(
    null,
  )
  const [upiProvider, setUpiProvider] = useState('')
  const [upiId, setUpiId] = useState('')
  const [upiTouched, setUpiTouched] = useState(false)
  const [card, setCard] = useState(initialCardFields)
  const [cardTouched, setCardTouched] = useState({
    cardholder: false,
    cardNumber: false,
    expiry: false,
    cvv: false,
  })
  const [bank, setBank] = useState('')
  const [processing, setProcessing] = useState(false)
  const [checkoutError, setCheckoutError] = useState('')
  const processingRef = useRef(false)

  const cardDigits = card.cardNumber.replace(/\D/g, '')
  const cardNetwork = detectCardNetwork(cardDigits)
  const cardErrors = {
    cardholder: card.cardholder.trim() ? '' : 'Enter the name on the card.',
    cardNumber: validateCardNumber(card.cardNumber) ?? '',
    expiry: validateCardExpiry(card.expiry) ?? '',
    cvv: /^\d{3,4}$/.test(card.cvv) ? '' : 'Enter a 3 or 4-digit CVV.',
  }
  const upiIdError = /^[A-Za-z0-9._-]{2,256}@[A-Za-z][A-Za-z0-9.-]{1,63}$/.test(
    upiId.trim(),
  )
    ? ''
    : 'Enter a valid UPI ID, such as name@bank.'
  const codEligible = summary.totalPayable < 5000

  const paymentIsValid = useMemo(() => {
    if (!selectedPayment) return false
    if (selectedPayment === 'upi') {
      return (
        Boolean(upiProvider) &&
        (upiProvider !== 'Enter UPI ID' || !upiIdError)
      )
    }
    if (selectedPayment === 'card') {
      return Object.values(cardErrors).every((error) => !error)
    }
    if (selectedPayment === 'netbanking') return Boolean(bank)
    return selectedPayment === 'cod' && codEligible
  }, [
    selectedPayment,
    upiProvider,
    upiIdError,
    cardErrors,
    bank,
    codEligible,
  ])
  const canPlaceOrder =
    selectedAddressIsValid && paymentIsValid && !processing

  if (items.length === 0 && !processing) {
    return (
      <Navigate
        to="/bag"
        replace
        state={{ message: 'Your bag is empty. Find a brew to get started.' }}
      />
    )
  }

  function openNewAddress() {
    setAddressDraft({ ...emptyAddress, id: createAddressId() })
    setAddressErrors({})
    setAddressFormError('')
  }

  function openAddressForEditing(address: DeliveryAddress) {
    setAddressDraft({ ...address })
    setAddressErrors({})
    setAddressFormError('')
  }

  function saveAddressDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!addressDraft) return
    const errors = validateAddress(addressDraft)
    setAddressErrors(errors)
    if (Object.keys(errors).length > 0) {
      setAddressFormError('Please check the highlighted address details.')
      return
    }
    saveAddress({
      ...addressDraft,
      fullName: addressDraft.fullName.trim(),
      phone: addressDraft.phone.replace(/\D/g, ''),
      building: addressDraft.building.trim(),
      street: addressDraft.street.trim(),
      city: addressDraft.city.trim(),
      state: addressDraft.state.trim(),
      pinCode: addressDraft.pinCode.trim(),
    })
    setAddressDraft(null)
    setAddressErrors({})
    setAddressFormError('')
  }

  function updateAddressField(
    key: keyof AddressErrors,
    value: string,
  ) {
    if (!addressDraft) return
    const safeValue =
      key === 'phone' || key === 'pinCode' ? value.replace(/\D/g, '') : value
    setAddressDraft({ ...addressDraft, [key]: safeValue })
    setAddressErrors((current) => ({ ...current, [key]: undefined }))
    setAddressFormError('')
  }

  function updateCardField(
    key: keyof typeof initialCardFields,
    value: string,
  ) {
    setCard((current) => ({ ...current, [key]: value }))
  }

  function validateSelectedPayment() {
    if (selectedPayment === 'upi' && upiProvider === 'Enter UPI ID') {
      setUpiTouched(true)
    }
    if (selectedPayment === 'card') {
      setCardTouched({
        cardholder: true,
        cardNumber: true,
        expiry: true,
        cvv: true,
      })
    }
  }

  async function placeOrder() {
    if (processingRef.current) return
    setCheckoutError('')
    validateSelectedPayment()

    if (items.length === 0) {
      navigate('/bag', { replace: true })
      return
    }
    if (
      !selectedAddressIsValid ||
      !selectedAddress ||
      !selectedPayment ||
      !paymentIsValid
    ) {
      setCheckoutError('Complete the address and payment details to continue.')
      return
    }
    if (selectedPayment === 'cod' && !codEligible) {
      setCheckoutError('Cash on Delivery is available only below ₹5,000.')
      return
    }

    processingRef.current = true
    setProcessing(true)
    try {
      await new Promise((resolve) => window.setTimeout(resolve, 1100))
      const finalSummary = calculateOrderSummary(items, appliedCoupon)
      if (items.length === 0) {
        navigate('/bag', { replace: true })
        return
      }
      if (selectedPayment === 'cod' && finalSummary.totalPayable >= 5000) {
        throw new Error('Cash on Delivery is available only below ₹5,000.')
      }

      const createdAt = new Date()
      const payment = {
        method: selectedPayment,
        label:
          selectedPayment === 'upi'
            ? upiProvider === 'Enter UPI ID'
              ? 'UPI ID'
              : `${upiProvider} · UPI`
            : selectedPayment === 'card'
              ? 'Credit / Debit Card'
              : selectedPayment === 'netbanking'
                ? bank
                : 'Cash on Delivery',
        status:
          selectedPayment === 'cod'
            ? 'Pay on delivery'
            : 'Payment simulated successfully',
        ...(selectedPayment === 'card' && cardNetwork !== 'Other'
          ? { network: cardNetwork }
          : {}),
      } as const
      const deliveryStart = addBusinessDays(createdAt, 3)
      const deliveryEnd = addBusinessDays(createdAt, 5)

      const order: CompletedOrder = {
        id: createOrderId(createdAt),
        createdAt: createdAt.toISOString(),
        items: items.map((item) => {
          const product = products.find(
            (entry) => entry.id === item.productId,
          )
          const variant = product?.variants.find(
            (entry) => entry.weight === item.selectedWeight,
          )
          if (!product || !variant) {
            throw new Error(`The product ${item.productName} is no longer available.`)
          }
          return {
            productId: product.id,
            productName: product.name,
            productImage: product.image,
            productImageAlt: product.imageAlt,
            selectedWeight: variant.weight,
            quantity: item.quantity,
            unitPrice: variant.price,
            mrp: variant.mrp,
            lineTotal: variant.price * item.quantity,
            productDiscount: (variant.mrp - variant.price) * item.quantity,
          }
        }),
        totals: {
          totalMRP: finalSummary.totalMRP,
          productDiscount: finalSummary.productDiscount,
          productSubtotal: finalSummary.productSubtotal,
          couponDiscount: finalSummary.couponDiscount,
          deliveryFee: finalSummary.deliveryFee,
          totalPayable: finalSummary.totalPayable,
        },
        couponCode:
          finalSummary.couponDiscount > 0 ? appliedCoupon?.code ?? null : null,
        address: { ...selectedAddress },
        payment,
        estimatedDelivery: {
          start: deliveryStart.toISOString(),
          end: deliveryEnd.toISOString(),
        },
      }

      completeOrder(order)
      setCard(initialCardFields)
      setUpiId('')
      setUpiProvider('')
      setBank('')
      navigate('/success', { replace: true })
    } catch (error) {
      setCheckoutError(
        error instanceof Error
          ? error.message
          : 'We could not complete the simulated order. Please try again.',
      )
      setProcessing(false)
      processingRef.current = false
    }
  }

  return (
    <main className="checkout-page">
      <header className="checkout-intro">
        <p className="eyebrow">JUST ONE MORE STEP</p>
        <h1>Let&apos;s get your <em>brew home.</em></h1>
        <p>Your perfect little collection is almost ready.</p>
        <nav className="checkout-progress" aria-label="Checkout progress">
          <Link to="/bag">Bag</Link>
          <span aria-hidden="true">→</span>
          <span aria-current="step">Checkout</span>
          <span aria-hidden="true">→</span>
          <span>Complete</span>
        </nav>
        <Link className="checkout-back-link" to="/bag">
          <ArrowLeft aria-hidden="true" size={15} /> Return to your bag
        </Link>
      </header>

      <fieldset
        className="checkout-disabled-fieldset"
        disabled={processing}
        aria-busy={processing}
      >
      <div className="checkout-layout">
        <div className="checkout-main-column">
          <section className="checkout-panel" aria-labelledby="address-heading">
            <div className="checkout-panel__heading">
              <span className="checkout-step-number">01</span>
              <div>
                <p className="eyebrow">DELIVERY ADDRESS</p>
                <h2 id="address-heading">Where should we send your happiness?</h2>
              </div>
            </div>

            {addresses.length > 0 ? (
              <div className="address-list" role="group" aria-label="Saved delivery addresses">
                {addresses.map((address) => {
                  const isSelected = selectedAddressId === address.id
                  return (
                    <article
                      className={`address-card${isSelected ? ' address-card--selected' : ''}`}
                      key={address.id}
                    >
                      <button
                        type="button"
                        className="address-card__select"
                        aria-pressed={isSelected}
                        onClick={() => selectAddress(address.id)}
                      >
                        <span className="address-card__type">
                          {getAddressIcon(address.type)} {address.type}
                        </span>
                        <strong>{address.fullName}</strong>
                        <span>{address.phone}</span>
                        <span>{address.building}</span>
                        <span>{address.street}</span>
                        <span>
                          {address.city}, {address.state} {address.pinCode}
                        </span>
                        {isSelected && (
                          <span className="address-card__selected">
                            <Check aria-hidden="true" size={14} /> Selected
                          </span>
                        )}
                      </button>
                      <button
                        type="button"
                        className="address-card__edit"
                        onClick={() => openAddressForEditing(address)}
                        aria-label={`Edit ${address.type.toLowerCase()} address`}
                      >
                        Edit
                      </button>
                    </article>
                  )
                })}
              </div>
            ) : (
              <p className="checkout-inline-error" role="alert">
                Add a valid delivery address to continue.
              </p>
            )}

            {!selectedAddressIsValid && selectedAddress && (
              <p className="checkout-inline-error" role="alert">
                The selected address needs a valid phone number and PIN code.
              </p>
            )}

            {!addressDraft ? (
              <button
                type="button"
                className="checkout-text-button"
                onClick={openNewAddress}
              >
                + Add a new address
              </button>
            ) : (
              <form className="address-form" onSubmit={saveAddressDraft} noValidate>
                <div className="address-form__heading">
                  <h3>
                    {addresses.some((address) => address.id === addressDraft.id)
                      ? 'Edit delivery address'
                      : 'Add a new address'}
                  </h3>
                  <button
                    type="button"
                    className="checkout-text-button"
                    onClick={() => setAddressDraft(null)}
                  >
                    Cancel
                  </button>
                </div>
                <div className="checkout-fields-grid">
                  {addressFields.map((field) => {
                    const error = addressErrors[field.key]
                    return (
                      <label
                        className={`checkout-field${field.key === 'building' || field.key === 'street' ? ' checkout-field--wide' : ''}`}
                        key={field.key}
                      >
                        <span>{field.label}</span>
                        <input
                          autoComplete={field.autoComplete}
                          inputMode={field.inputMode}
                          maxLength={field.maxLength}
                          value={addressDraft[field.key]}
                          aria-invalid={Boolean(error)}
                          aria-describedby={error ? `address-${field.key}-error` : undefined}
                          onChange={(event) =>
                            updateAddressField(field.key, event.target.value)
                          }
                        />
                        {error && (
                          <span
                            className="checkout-field__error"
                            id={`address-${field.key}-error`}
                            role="alert"
                          >
                            {error}
                          </span>
                        )}
                      </label>
                    )
                  })}
                  <label className="checkout-field">
                    <span>Address type</span>
                    <select
                      value={addressDraft.type}
                      onChange={(event) =>
                        setAddressDraft({
                          ...addressDraft,
                          type: event.target.value as AddressType,
                        })
                      }
                    >
                      <option>Home</option>
                      <option>Work</option>
                      <option>Other</option>
                    </select>
                  </label>
                </div>
                {addressFormError && (
                  <p className="checkout-inline-error" role="alert">
                    {addressFormError}
                  </p>
                )}
                <button className="checkout-secondary-button" type="submit">
                  Save address
                </button>
              </form>
            )}
          </section>

          <section className="checkout-panel" aria-labelledby="payment-heading">
            <div className="checkout-panel__heading">
              <span className="checkout-step-number">02</span>
              <div>
                <p className="eyebrow">PAYMENT METHOD</p>
                <h2 id="payment-heading">Choose how you&apos;d like to pay.</h2>
              </div>
            </div>

            <p className="demo-payment-notice" role="note">
              Demo checkout: Payments are simulated. Please do not enter real card
              details or payment credentials.
            </p>

            <div className="payment-method-grid" role="group" aria-label="Payment method">
              <button
                type="button"
                aria-pressed={selectedPayment === 'upi'}
                className={`payment-method${selectedPayment === 'upi' ? ' payment-method--selected' : ''}`}
                onClick={() => setSelectedPayment('upi')}
              >
                <Smartphone aria-hidden="true" size={19} />
                <span>UPI</span>
              </button>
              <button
                type="button"
                aria-pressed={selectedPayment === 'card'}
                className={`payment-method${selectedPayment === 'card' ? ' payment-method--selected' : ''}`}
                onClick={() => setSelectedPayment('card')}
              >
                <CreditCard aria-hidden="true" size={19} />
                <span>Credit / Debit Card</span>
              </button>
              <button
                type="button"
                aria-pressed={selectedPayment === 'netbanking'}
                className={`payment-method${selectedPayment === 'netbanking' ? ' payment-method--selected' : ''}`}
                onClick={() => setSelectedPayment('netbanking')}
              >
                <Landmark aria-hidden="true" size={19} />
                <span>Net Banking</span>
              </button>
              <button
                type="button"
                aria-pressed={selectedPayment === 'cod'}
                aria-disabled={!codEligible}
                disabled={!codEligible}
                className={`payment-method${selectedPayment === 'cod' ? ' payment-method--selected' : ''}${!codEligible ? ' payment-method--disabled' : ''}`}
                onClick={() => {
                  if (codEligible) setSelectedPayment('cod')
                }}
              >
                <Banknote aria-hidden="true" size={19} />
                <span>Cash on Delivery</span>
              </button>
            </div>

            {selectedPayment === 'upi' && (
              <div className="payment-detail-panel">
                <p className="payment-detail-title">Choose a UPI option</p>
                <div className="upi-options" role="group" aria-label="UPI option">
                  {['Google Pay', 'PhonePe', 'Paytm', 'Enter UPI ID'].map(
                    (provider) => (
                      <button
                        type="button"
                        aria-pressed={upiProvider === provider}
                        className={`upi-option${upiProvider === provider ? ' upi-option--selected' : ''}`}
                        key={provider}
                        onClick={() => {
                          setUpiProvider(provider)
                          setUpiTouched(false)
                        }}
                      >
                        {provider === 'Enter UPI ID' ? (
                          <CreditCard aria-hidden="true" size={16} />
                        ) : (
                          <Smartphone aria-hidden="true" size={16} />
                        )}
                        {provider}
                      </button>
                    ),
                  )}
                </div>
                {upiProvider === 'Enter UPI ID' && (
                  <label className="checkout-field checkout-field--single">
                    <span>UPI ID</span>
                    <input
                      autoComplete="off"
                      value={upiId}
                      placeholder="name@bank"
                      aria-invalid={upiTouched && Boolean(upiIdError)}
                      aria-describedby={
                        upiTouched && upiIdError ? 'upi-id-error' : undefined
                      }
                      onBlur={() => setUpiTouched(true)}
                      onChange={(event) => setUpiId(event.target.value)}
                    />
                    {upiTouched && upiIdError && (
                      <span className="checkout-field__error" id="upi-id-error" role="alert">
                        {upiIdError}
                      </span>
                    )}
                  </label>
                )}
                {!upiProvider && (
                  <p className="checkout-hint">Choose an app or enter a UPI ID.</p>
                )}
              </div>
            )}

            {selectedPayment === 'card' && (
              <div className="payment-detail-panel card-form">
                <label className="checkout-field checkout-field--single">
                  <span>Cardholder name</span>
                  <input
                    autoComplete="off"
                    value={card.cardholder}
                    aria-invalid={cardTouched.cardholder && Boolean(cardErrors.cardholder)}
                    onBlur={() =>
                      setCardTouched((current) => ({ ...current, cardholder: true }))
                    }
                    onChange={(event) =>
                      updateCardField('cardholder', event.target.value)
                    }
                  />
                  {cardTouched.cardholder && cardErrors.cardholder && (
                    <span className="checkout-field__error" role="alert">
                      {cardErrors.cardholder}
                    </span>
                  )}
                </label>
                <label className="checkout-field checkout-field--single">
                  <span className="checkout-field__label-row">
                    Card number
                    <span aria-live="polite">
                      {cardDigits
                        ? cardNetwork === 'Other'
                          ? 'Network not recognised'
                          : `${cardNetwork} detected`
                        : ''}
                    </span>
                  </span>
                  <input
                    autoComplete="off"
                    inputMode="numeric"
                    maxLength={23}
                    value={card.cardNumber}
                    placeholder="0000 0000 0000 0000"
                    aria-invalid={cardTouched.cardNumber && Boolean(cardErrors.cardNumber)}
                    onBlur={() =>
                      setCardTouched((current) => ({ ...current, cardNumber: true }))
                    }
                    onChange={(event) =>
                      updateCardField('cardNumber', formatCardNumber(event.target.value))
                    }
                  />
                  {cardTouched.cardNumber && cardErrors.cardNumber && (
                    <span className="checkout-field__error" role="alert">
                      {cardErrors.cardNumber}
                    </span>
                  )}
                </label>
                <div className="checkout-fields-grid checkout-fields-grid--compact">
                  <label className="checkout-field">
                    <span>Expiry (MM/YY)</span>
                    <input
                      autoComplete="off"
                      inputMode="numeric"
                      maxLength={5}
                      placeholder="MM/YY"
                      value={card.expiry}
                      aria-invalid={cardTouched.expiry && Boolean(cardErrors.expiry)}
                      onBlur={() =>
                        setCardTouched((current) => ({ ...current, expiry: true }))
                      }
                      onChange={(event) =>
                        updateCardField('expiry', formatExpiry(event.target.value))
                      }
                    />
                    {cardTouched.expiry && cardErrors.expiry && (
                      <span className="checkout-field__error" role="alert">
                        {cardErrors.expiry}
                      </span>
                    )}
                  </label>
                  <label className="checkout-field">
                    <span>CVV</span>
                    <input
                      autoComplete="off"
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      value={card.cvv}
                      aria-invalid={cardTouched.cvv && Boolean(cardErrors.cvv)}
                      onBlur={() =>
                        setCardTouched((current) => ({ ...current, cvv: true }))
                      }
                      onChange={(event) =>
                        updateCardField(
                          'cvv',
                          event.target.value.replace(/\D/g, '').slice(0, 4),
                        )
                      }
                    />
                    {cardTouched.cvv && cardErrors.cvv && (
                      <span className="checkout-field__error" role="alert">
                        {cardErrors.cvv}
                      </span>
                    )}
                  </label>
                </div>
              </div>
            )}

            {selectedPayment === 'netbanking' && (
              <div className="payment-detail-panel">
                <p className="payment-detail-title">Choose your bank</p>
                <div className="bank-options">
                  {banks.slice(0, 5).map((bankName) => (
                    <button
                      type="button"
                      className={`bank-option${bank === bankName ? ' bank-option--selected' : ''}`}
                      aria-pressed={bank === bankName}
                      key={bankName}
                      onClick={() => setBank(bankName)}
                    >
                      <Landmark aria-hidden="true" size={16} />
                      {bankName}
                    </button>
                  ))}
                </div>
                <label className="checkout-field checkout-field--single bank-select">
                  <span>Or select another bank</span>
                  <select
                    value={bank}
                    onChange={(event) => setBank(event.target.value)}
                  >
                    <option value="">Choose a bank</option>
                    {banks.map((bankName) => (
                      <option key={bankName} value={bankName}>
                        {bankName}
                      </option>
                    ))}
                  </select>
                </label>
                {!bank && (
                  <p className="checkout-hint">Select a bank to continue.</p>
                )}
              </div>
            )}

            {selectedPayment === 'cod' && (
              <div className="payment-detail-panel cod-note">
                {codEligible ? (
                  <p>
                    Pay in cash when your order arrives. Cash on Delivery is
                    available for orders below ₹5,000.
                  </p>
                ) : (
                  <p role="alert">
                    Cash on Delivery is unavailable because this order is ₹5,000
                    or more. Choose another payment method.
                  </p>
                )}
              </div>
            )}

            {!codEligible && (
              <p className="cod-limit-note">
                Cash on Delivery is available only when the final payable amount
                is below {formatPrice(5000)}.
              </p>
            )}

            {!selectedPayment && (
              <p className="checkout-hint">Choose a payment method to continue.</p>
            )}
            {checkoutError && (
              <p className="checkout-inline-error" role="alert">
                {checkoutError}
              </p>
            )}
          </section>
        </div>

        <aside className="checkout-aside" aria-label="Order summary">
          <section className="checkout-summary" aria-labelledby="checkout-summary-heading">
            <p className="eyebrow">A LITTLE LOOK AT YOUR BAG</p>
            <h2 id="checkout-summary-heading">Order summary</h2>
            <div className="checkout-items">
              {items.map((item) => {
                const product = products.find(
                  (entry) => entry.id === item.productId,
                )
                return (
                  <article
                    className="checkout-item"
                    key={`${item.productId}-${item.selectedWeight}`}
                  >
                    <img
                      src={item.productImage}
                      alt={product?.imageAlt ?? item.productName}
                    />
                    <div className="checkout-item__details">
                      <strong>{item.productName}</strong>
                      <span>
                        {item.selectedWeight} · Qty {item.quantity}
                      </span>
                      <span>
                        {formatPrice(item.price)} each
                      </span>
                    </div>
                    <strong className="checkout-item__total">
                      {formatPrice(item.price * item.quantity)}
                    </strong>
                  </article>
                )
              })}
            </div>

            <dl className="checkout-totals">
              <div>
                <dt>Total MRP</dt>
                <dd>{formatPrice(summary.totalMRP)}</dd>
              </div>
              <div>
                <dt>Product discount</dt>
                <dd className="checkout-saving">
                  − {formatPrice(summary.productDiscount)}
                </dd>
              </div>
              {appliedCoupon && (
                <div>
                  <dt>Coupon · {appliedCoupon.code}</dt>
                  <dd className="checkout-saving">
                    − {formatPrice(summary.couponDiscount)}
                  </dd>
                </div>
              )}
              <div>
                <dt>Delivery fee</dt>
                <dd>{formatPrice(summary.deliveryFee)}</dd>
              </div>
              <div className="checkout-total">
                <dt>Total payable</dt>
                <dd>{formatPrice(summary.totalPayable)}</dd>
              </div>
            </dl>

            <div className="checkout-payable-callout" aria-live="polite">
              <span>You are paying</span>
              <strong>{formatPrice(summary.totalPayable)}</strong>
            </div>
            <button
              type="button"
              className="checkout-place-order"
              onClick={() => void placeOrder()}
              disabled={!canPlaceOrder}
            >
              {processing ? (
                <>
                  <LoaderCircle className="checkout-spinner" aria-hidden="true" size={17} />
                  Processing your order...
                </>
              ) : selectedPayment === 'cod' ? (
                <>Confirm Order — {formatPrice(summary.totalPayable)}</>
              ) : (
                <>Pay {formatPrice(summary.totalPayable)} &amp; Place Order</>
              )}
            </button>
            <p className="checkout-submit-hint">
              {!selectedAddressIsValid
                ? 'Select a valid delivery address.'
                : !paymentIsValid
                  ? 'Complete your payment selection to place the order.'
                  : 'This is a simulated order; no payment will be taken.'}
            </p>
            <Link className="checkout-summary-back" to="/bag">
              <ArrowLeft aria-hidden="true" size={14} /> Back to your bag
            </Link>
          </section>
        </aside>
      </div>
      </fieldset>
    </main>
  )
}

export default CheckoutPage
