import type { DeliveryAddress, PaymentNetwork } from '../types/checkout'

export type AddressErrors = Partial<
  Record<keyof Omit<DeliveryAddress, 'id' | 'type'>, string>
>

export const initialDeliveryAddress: DeliveryAddress = {
  id: 'sample-home-address',
  fullName: 'Mira Rao',
  phone: '9876543210',
  building: '14, The Coffee House',
  street: 'Brew Lane, Indiranagar',
  city: 'Bengaluru',
  state: 'Karnataka',
  pinCode: '560038',
  type: 'Home',
}

export function validateAddress(address: DeliveryAddress): AddressErrors {
  const errors: AddressErrors = {}
  if (!address.fullName.trim()) errors.fullName = 'Enter the recipient’s name.'
  if (!/^[6-9]\d{9}$/.test(address.phone.replace(/\D/g, ''))) {
    errors.phone = 'Enter a valid 10-digit Indian phone number.'
  }
  if (!address.building.trim()) errors.building = 'Enter a house or building.'
  if (!address.street.trim()) errors.street = 'Enter a street or area.'
  if (!address.city.trim()) errors.city = 'Enter a city.'
  if (!address.state.trim()) errors.state = 'Enter a state.'
  if (!/^\d{6}$/.test(address.pinCode)) {
    errors.pinCode = 'Enter a valid 6-digit PIN code.'
  }
  return errors
}

export function detectCardNetwork(cardNumber: string): PaymentNetwork {
  const digits = cardNumber.replace(/\D/g, '')
  if (digits.startsWith('4')) return 'Visa'
  const firstTwo = Number(digits.slice(0, 2))
  const firstFour = Number(digits.slice(0, 4))
  if (
    (firstTwo >= 51 && firstTwo <= 55) ||
    (firstFour >= 2221 && firstFour <= 2720)
  ) {
    return 'Mastercard'
  }
  if (/^(60|65|81|82)/.test(digits)) return 'RuPay'
  return 'Other'
}

export function validateCardNumber(cardNumber: string): string | null {
  const digits = cardNumber.replace(/\D/g, '')
  if (digits.length === 0) return 'Enter a card number.'

  const network = detectCardNetwork(digits)
  const validLength =
    network === 'Visa'
      ? [13, 16, 19].includes(digits.length)
      : digits.length === 16

  return validLength ? null : 'Enter a valid card number length.'
}

export function validateCardExpiry(expiry: string, now = new Date()) {
  if (!/^\d{2}\/\d{2}$/.test(expiry)) return 'Enter expiry as MM/YY.'
  const [monthText, yearText] = expiry.split('/')
  const month = Number(monthText)
  const year = 2000 + Number(yearText)
  if (month < 1 || month > 12) return 'Enter a valid expiry month.'
  if (
    year < now.getFullYear() ||
    (year === now.getFullYear() && month < now.getMonth() + 1)
  ) {
    return 'This card has expired.'
  }
  return null
}

export function addBusinessDays(date: Date, businessDays: number) {
  const result = new Date(date)
  let added = 0
  while (added < businessDays) {
    result.setDate(result.getDate() + 1)
    if (result.getDay() !== 0 && result.getDay() !== 6) added += 1
  }
  return result
}

export function createOrderId(date: Date) {
  const datePart = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('')
  const randomPart = window.crypto.randomUUID().replace(/-/g, '').slice(0, 8)
  return `BR-${datePart}-${randomPart.toUpperCase()}`
}

export function formatDate(date: string | Date, options?: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    ...options,
  }).format(typeof date === 'string' ? new Date(date) : date)
}

export function formatOrderDate(date: string) {
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(date))
}

export function formatAddressLines(address: DeliveryAddress) {
  return [
    address.building,
    address.street,
    `${address.city}, ${address.state} ${address.pinCode}`,
  ]
}
