import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react'
import type {
  AppliedCoupon,
  CartItem,
  Product,
  ProductVariant,
} from '../types/product'
import type {
  CompletedOrder,
  DeliveryAddress,
  OrderItem,
} from '../types/checkout'
import { products } from '../data/products'
import { initialDeliveryAddress } from '../utils/checkout'

const STORAGE_KEY = 'the-brew-room-cart'
const COUPON_STORAGE_KEY = 'the-brew-room-coupon'
const ADDRESS_STORAGE_KEY = 'the-brew-room-addresses'
const ORDER_STORAGE_KEY = 'the-brew-room-latest-order'

type CartState = {
  items: CartItem[]
  appliedCoupon: AppliedCoupon | null
  addresses: DeliveryAddress[]
  selectedAddressId: string
  latestOrder: CompletedOrder | null
}

type CartAction =
  | { type: 'add'; item: CartItem }
  | { type: 'increase'; productId: string; weight: string }
  | { type: 'decrease'; productId: string; weight: string }
  | { type: 'remove'; productId: string; weight: string }
  | {
      type: 'change-variant'
      productId: string
      currentWeight: string
      variant: ProductVariant
    }
  | { type: 'apply-coupon'; coupon: AppliedCoupon }
  | { type: 'remove-coupon' }
  | { type: 'save-address'; address: DeliveryAddress }
  | { type: 'select-address'; addressId: string }
  | { type: 'complete-order'; order: CompletedOrder }
  | { type: 'clear-cart' }

type CartContextValue = {
  items: CartItem[]
  itemCount: number
  appliedCoupon: AppliedCoupon | null
  addresses: DeliveryAddress[]
  selectedAddressId: string
  latestOrder: CompletedOrder | null
  addItem: (product: Product, variant: ProductVariant) => void
  increaseQuantity: (productId: string, weight: string) => void
  decreaseQuantity: (productId: string, weight: string) => void
  removeItem: (productId: string, weight: string) => void
  changeVariant: (
    productId: string,
    currentWeight: string,
    variant: ProductVariant,
  ) => void
  applyCoupon: (coupon: AppliedCoupon) => void
  removeCoupon: () => void
  saveAddress: (address: DeliveryAddress) => void
  selectAddress: (addressId: string) => void
  completeOrder: (order: CompletedOrder) => void
  clearCart: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

function isCartItem(value: unknown): value is CartItem {
  if (typeof value !== 'object' || value === null) return false
  const item = value as Record<string, unknown>
  return (
    typeof item.productId === 'string' &&
    typeof item.productName === 'string' &&
    typeof item.productImage === 'string' &&
    typeof item.selectedWeight === 'string' &&
    typeof item.price === 'number' &&
    Number.isFinite(item.price) &&
    typeof item.quantity === 'number' &&
    Number.isInteger(item.quantity) &&
    item.quantity > 0
  )
}

function isAppliedCoupon(value: unknown): value is AppliedCoupon {
  if (typeof value !== 'object' || value === null) return false
  const coupon = value as Record<string, unknown>
  return (
    typeof coupon.code === 'string' &&
    typeof coupon.discountAmount === 'number' &&
    Number.isFinite(coupon.discountAmount) &&
    coupon.discountAmount >= 0 &&
    (coupon.discountType === undefined ||
      coupon.discountType === 'percentage' ||
      coupon.discountType === 'flat') &&
    (coupon.discountValue === undefined ||
      (typeof coupon.discountValue === 'number' &&
        Number.isFinite(coupon.discountValue) &&
        coupon.discountValue >= 0)) &&
    (coupon.maximumDiscount === undefined ||
      (typeof coupon.maximumDiscount === 'number' &&
        Number.isFinite(coupon.maximumDiscount) &&
        coupon.maximumDiscount >= 0)) &&
    (coupon.minimumOrder === undefined ||
      (typeof coupon.minimumOrder === 'number' &&
        Number.isFinite(coupon.minimumOrder) &&
        coupon.minimumOrder >= 0)) &&
    (coupon.expiresAt === undefined || typeof coupon.expiresAt === 'string')
  )
}

function isDeliveryAddress(value: unknown): value is DeliveryAddress {
  if (typeof value !== 'object' || value === null) return false
  const address = value as Record<string, unknown>
  return (
    typeof address.id === 'string' &&
    typeof address.fullName === 'string' &&
    typeof address.phone === 'string' &&
    typeof address.building === 'string' &&
    typeof address.street === 'string' &&
    typeof address.city === 'string' &&
    typeof address.state === 'string' &&
    typeof address.pinCode === 'string' &&
    (address.type === 'Home' ||
      address.type === 'Work' ||
      address.type === 'Other')
  )
}

function isOrderItem(value: unknown): value is OrderItem {
  if (typeof value !== 'object' || value === null) return false
  const item = value as Record<string, unknown>
  return (
    typeof item.productId === 'string' &&
    typeof item.productName === 'string' &&
    typeof item.productImage === 'string' &&
    typeof item.productImageAlt === 'string' &&
    typeof item.selectedWeight === 'string' &&
    typeof item.quantity === 'number' &&
    Number.isInteger(item.quantity) &&
    item.quantity > 0 &&
    typeof item.unitPrice === 'number' &&
    Number.isFinite(item.unitPrice) &&
    typeof item.mrp === 'number' &&
    Number.isFinite(item.mrp) &&
    typeof item.lineTotal === 'number' &&
    Number.isFinite(item.lineTotal) &&
    typeof item.productDiscount === 'number' &&
    Number.isFinite(item.productDiscount)
  )
}

function isCompletedOrder(value: unknown): value is CompletedOrder {
  if (typeof value !== 'object' || value === null) return false
  const order = value as Record<string, unknown>
  const totals = order.totals
  const payment = order.payment
  const delivery = order.estimatedDelivery
  const amountKeys = [
    'totalMRP',
    'productDiscount',
    'productSubtotal',
    'couponDiscount',
    'deliveryFee',
    'totalPayable',
  ]
  const validTotals =
    typeof totals === 'object' &&
    totals !== null &&
    amountKeys.every((key) => {
      const amount = (totals as Record<string, unknown>)[key]
      return typeof amount === 'number' && Number.isFinite(amount) && amount >= 0
    })
  const validPayment =
    typeof payment === 'object' &&
    payment !== null &&
    ['upi', 'card', 'netbanking', 'cod'].includes(
      String((payment as Record<string, unknown>).method),
    ) &&
    typeof (payment as Record<string, unknown>).label === 'string' &&
    typeof (payment as Record<string, unknown>).status === 'string'
  return (
    typeof order.id === 'string' &&
    typeof order.createdAt === 'string' &&
    Number.isFinite(Date.parse(order.createdAt)) &&
    Array.isArray(order.items) &&
    order.items.length > 0 &&
    order.items.every(isOrderItem) &&
    validTotals &&
    (order.couponCode === null || typeof order.couponCode === 'string') &&
    isDeliveryAddress(order.address) &&
    validPayment &&
    typeof delivery === 'object' &&
    delivery !== null &&
    typeof (delivery as Record<string, unknown>).start === 'string' &&
    Number.isFinite(
      Date.parse((delivery as Record<string, unknown>).start as string),
    ) &&
    typeof (delivery as Record<string, unknown>).end === 'string' &&
    Number.isFinite(Date.parse((delivery as Record<string, unknown>).end as string))
  )
}

function readStoredState(): CartState {
  let items: CartItem[] = []
  let appliedCoupon: AppliedCoupon | null = null
  let addresses = [initialDeliveryAddress]
  let selectedAddressId = initialDeliveryAddress.id
  let latestOrder: CompletedOrder | null = null

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const parsed: unknown = JSON.parse(stored)
      if (!Array.isArray(parsed)) {
        throw new Error('Stored cart data must be an array.')
      }

      const validItems = parsed.filter(isCartItem)
      items = validItems.flatMap((item) => {
        const product = products.find((entry) => entry.id === item.productId)
        const variant = product?.variants.find(
          (entry) => entry.weight === item.selectedWeight,
        )
        if (!product || !variant) return []

        return [
          {
            ...item,
            productName: product.name,
            productImage: product.image,
            price: variant.price,
          },
        ]
      })
      if (items.length !== parsed.length) {
        console.error('Some invalid cart entries were ignored while restoring the cart.')
      }
    }
  } catch (error) {
    console.error('Unable to restore the saved shopping bag.', error)
  }

  try {
    const storedCoupon = window.localStorage.getItem(COUPON_STORAGE_KEY)
    if (storedCoupon) {
      const parsed: unknown = JSON.parse(storedCoupon)
      if (isAppliedCoupon(parsed)) {
        appliedCoupon = parsed
      } else {
        console.error('Invalid saved coupon data was ignored.')
      }
    }
  } catch (error) {
    console.error('Unable to restore the saved coupon.', error)
  }

  try {
    const storedAddresses = window.localStorage.getItem(ADDRESS_STORAGE_KEY)
    if (storedAddresses) {
      const parsed: unknown = JSON.parse(storedAddresses)
      if (typeof parsed !== 'object' || parsed === null) {
        throw new Error('Stored delivery addresses must be an object.')
      }
      const saved = parsed as Record<string, unknown>
      if (Array.isArray(saved.addresses)) {
        const validAddresses = saved.addresses.filter(isDeliveryAddress)
        if (validAddresses.length > 0) addresses = validAddresses
      }
      if (
        typeof saved.selectedAddressId === 'string' &&
        addresses.some((address) => address.id === saved.selectedAddressId)
      ) {
        selectedAddressId = saved.selectedAddressId
      } else {
        selectedAddressId = addresses[0].id
      }
    }
  } catch (error) {
    console.error('Unable to restore saved delivery addresses.', error)
  }

  try {
    const storedOrder = window.localStorage.getItem(ORDER_STORAGE_KEY)
    if (storedOrder) {
      const parsed: unknown = JSON.parse(storedOrder)
      if (isCompletedOrder(parsed)) {
        latestOrder = parsed
      } else {
        console.error('Invalid saved order data was ignored.')
      }
    }
  } catch (error) {
    console.error('Unable to restore the most recent order.', error)
  }

  return {
    items,
    appliedCoupon,
    addresses,
    selectedAddressId,
    latestOrder,
  }
}

function cartReducer(state: CartState, action: CartAction): CartState {
  if (action.type === 'apply-coupon') {
    return { ...state, appliedCoupon: action.coupon }
  }
  if (action.type === 'remove-coupon') {
    return { ...state, appliedCoupon: null }
  }
  if (action.type === 'save-address') {
    const existing = state.addresses.some(
      (address) => address.id === action.address.id,
    )
    return {
      ...state,
      addresses: existing
        ? state.addresses.map((address) =>
            address.id === action.address.id ? action.address : address,
          )
        : [...state.addresses, action.address],
      selectedAddressId: action.address.id,
    }
  }
  if (action.type === 'select-address') {
    return state.addresses.some((address) => address.id === action.addressId)
      ? { ...state, selectedAddressId: action.addressId }
      : state
  }
  if (action.type === 'complete-order') {
    return {
      ...state,
      items: [],
      appliedCoupon: null,
      latestOrder: action.order,
    }
  }
  if (action.type === 'clear-cart') {
    return { ...state, items: [], appliedCoupon: null }
  }

  const { items } = state

  if (action.type === 'add') {
    const existingIndex = items.findIndex(
      (item) =>
        item.productId === action.item.productId &&
        item.selectedWeight === action.item.selectedWeight,
    )

    if (existingIndex < 0) return { ...state, items: [...items, action.item] }

    return {
      ...state,
      items: items.map((item, index) =>
        index === existingIndex
          ? { ...item, quantity: item.quantity + action.item.quantity }
          : item,
      ),
    }
  }

  if (action.type === 'increase' || action.type === 'decrease') {
    const quantityChange = action.type === 'increase' ? 1 : -1
    return {
      ...state,
      items: items.map((item) => {
        if (
          item.productId !== action.productId ||
          item.selectedWeight !== action.weight
        ) {
          return item
        }
        return { ...item, quantity: Math.max(1, item.quantity + quantityChange) }
      }),
    }
  }

  if (action.type === 'remove') {
    return {
      ...state,
      items: items.filter(
        (item) =>
          item.productId !== action.productId ||
          item.selectedWeight !== action.weight,
      ),
    }
  }

  const sourceIndex = items.findIndex(
    (item) =>
      item.productId === action.productId &&
      item.selectedWeight === action.currentWeight,
  )
  if (sourceIndex < 0) return state
  if (action.currentWeight === action.variant.weight) return state

  const source = items[sourceIndex]
  const matchingIndex = items.findIndex(
    (item) =>
      item.productId === action.productId &&
      item.selectedWeight === action.variant.weight,
  )
  if (matchingIndex < 0) {
    return {
      ...state,
      items: items.map((item, index) =>
        index === sourceIndex
          ? {
              ...item,
              selectedWeight: action.variant.weight,
              price: action.variant.price,
            }
          : item,
      ),
    }
  }

  return {
    ...state,
    items: items.flatMap((item, index) => {
      if (index === sourceIndex) return []
      if (index === matchingIndex) {
        return [
          {
            ...item,
            price: action.variant.price,
            quantity: item.quantity + source.quantity,
          },
        ]
      }
      return [item]
    }),
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, undefined, readStoredState)
  const {
    items,
    appliedCoupon,
    addresses,
    selectedAddressId,
    latestOrder,
  } = state

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch (error) {
      console.error('Unable to save the shopping bag to localStorage.', error)
    }
  }, [items])

  useEffect(() => {
    try {
      if (appliedCoupon) {
        window.localStorage.setItem(
          COUPON_STORAGE_KEY,
          JSON.stringify(appliedCoupon),
        )
      } else {
        window.localStorage.removeItem(COUPON_STORAGE_KEY)
      }
    } catch (error) {
      console.error('Unable to save the applied coupon.', error)
    }
  }, [appliedCoupon])

  useEffect(() => {
    try {
      window.localStorage.setItem(
        ADDRESS_STORAGE_KEY,
        JSON.stringify({ addresses, selectedAddressId }),
      )
    } catch (error) {
      console.error('Unable to save delivery addresses.', error)
    }
  }, [addresses, selectedAddressId])

  useEffect(() => {
    if (!latestOrder) return
    try {
      window.localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(latestOrder))
    } catch (error) {
      console.error('Unable to save the completed order.', error)
    }
  }, [latestOrder])

  const value = useMemo(
    () => ({
      items,
      itemCount: items.reduce((count, item) => count + item.quantity, 0),
      appliedCoupon,
      addresses,
      selectedAddressId,
      latestOrder,
      addItem: (product: Product, variant: ProductVariant) => {
        dispatch({
          type: 'add',
          item: {
            productId: product.id,
            productName: product.name,
            productImage: product.image,
            selectedWeight: variant.weight,
            price: variant.price,
            quantity: 1,
          },
        })
      },
      increaseQuantity: (productId: string, weight: string) =>
        dispatch({ type: 'increase', productId, weight }),
      decreaseQuantity: (productId: string, weight: string) =>
        dispatch({ type: 'decrease', productId, weight }),
      removeItem: (productId: string, weight: string) =>
        dispatch({ type: 'remove', productId, weight }),
      changeVariant: (
        productId: string,
        currentWeight: string,
        variant: ProductVariant,
      ) => dispatch({ type: 'change-variant', productId, currentWeight, variant }),
      applyCoupon: (coupon: AppliedCoupon) =>
        dispatch({ type: 'apply-coupon', coupon }),
      removeCoupon: () => dispatch({ type: 'remove-coupon' }),
      saveAddress: (address: DeliveryAddress) =>
        dispatch({ type: 'save-address', address }),
      selectAddress: (addressId: string) =>
        dispatch({ type: 'select-address', addressId }),
      completeOrder: (order: CompletedOrder) => {
        const previous = {
          cart: window.localStorage.getItem(STORAGE_KEY),
          coupon: window.localStorage.getItem(COUPON_STORAGE_KEY),
          order: window.localStorage.getItem(ORDER_STORAGE_KEY),
        }
        try {
          window.localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(order))
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify([]))
          window.localStorage.removeItem(COUPON_STORAGE_KEY)
        } catch (error) {
          try {
            if (previous.cart === null) {
              window.localStorage.removeItem(STORAGE_KEY)
            } else {
              window.localStorage.setItem(STORAGE_KEY, previous.cart)
            }
            if (previous.coupon === null) {
              window.localStorage.removeItem(COUPON_STORAGE_KEY)
            } else {
              window.localStorage.setItem(COUPON_STORAGE_KEY, previous.coupon)
            }
            if (previous.order === null) {
              window.localStorage.removeItem(ORDER_STORAGE_KEY)
            } else {
              window.localStorage.setItem(ORDER_STORAGE_KEY, previous.order)
            }
          } catch (restoreError) {
            console.error('Unable to restore checkout storage after a failed order save.', restoreError)
          }
          console.error('Unable to save the completed order before clearing the cart.', error)
          throw new Error('We could not save your order. Please try again.')
        }
        dispatch({ type: 'complete-order', order })
      },
      clearCart: () => dispatch({ type: 'clear-cart' }),
    }),
    [
      items,
      appliedCoupon,
      addresses,
      selectedAddressId,
      latestOrder,
    ],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartProvider.')
  }
  return context
}
