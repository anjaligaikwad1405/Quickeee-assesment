export type AddressType = 'Home' | 'Work' | 'Other'

export type DeliveryAddress = {
  id: string
  fullName: string
  phone: string
  building: string
  street: string
  city: string
  state: string
  pinCode: string
  type: AddressType
}

export type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'cod'

export type PaymentNetwork = 'Visa' | 'Mastercard' | 'RuPay' | 'Other'

export type OrderPayment = {
  method: PaymentMethod
  label: string
  status: string
  network?: PaymentNetwork
}

export type OrderItem = {
  productId: string
  productName: string
  productImage: string
  productImageAlt: string
  selectedWeight: string
  quantity: number
  unitPrice: number
  mrp: number
  lineTotal: number
  productDiscount: number
}

export type OrderTotals = {
  totalMRP: number
  productDiscount: number
  productSubtotal: number
  couponDiscount: number
  deliveryFee: number
  totalPayable: number
}

export type CompletedOrder = {
  id: string
  createdAt: string
  items: OrderItem[]
  totals: OrderTotals
  couponCode: string | null
  address: DeliveryAddress
  payment: OrderPayment
  estimatedDelivery: {
    start: string
    end: string
  }
}
