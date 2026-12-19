import { products } from '../data/products'
import type { AppliedCoupon, CartItem } from '../types/product'
import type { Coupon } from '../types/coupon'

export const FREE_DELIVERY_THRESHOLD = 999
export const DELIVERY_FEE = 49

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

export function formatPrice(amount: number) {
  return currencyFormatter.format(amount)
}

export function calculateCouponDiscount(
  subtotal: number,
  coupon: Pick<
    Coupon,
    'discountType' | 'discountValue' | 'maximumDiscount' | 'minimumOrder'
  >,
) {
  if (subtotal < coupon.minimumOrder || subtotal <= 0) return 0

  const calculated =
    coupon.discountType === 'percentage'
      ? (subtotal * coupon.discountValue) / 100
      : coupon.discountValue
  const capped = Math.min(calculated, coupon.maximumDiscount ?? calculated, subtotal)
  return Math.max(0, Math.round(capped))
}

function calculateAppliedCouponDiscount(
  subtotal: number,
  coupon: AppliedCoupon,
) {
  if (coupon.discountType && typeof coupon.discountValue === 'number') {
    if (
      typeof coupon.minimumOrder === 'number' &&
      subtotal < coupon.minimumOrder
    ) {
      return 0
    }
    if (coupon.expiresAt && coupon.expiresAt < getLocalDateString()) return 0

    return calculateCouponDiscount(subtotal, {
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      maximumDiscount: coupon.maximumDiscount,
      minimumOrder: coupon.minimumOrder ?? 0,
    })
  }
  return Math.min(subtotal, Math.max(0, coupon.discountAmount))
}

function getLocalDateString(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}

export function calculateOrderSummary(
  items: CartItem[],
  appliedCoupon: AppliedCoupon | null,
) {
  const totalMRP = items.reduce((total, item) => {
    const product = products.find((entry) => entry.id === item.productId)
    const variant = product?.variants.find(
      (entry) => entry.weight === item.selectedWeight,
    )
    if (!variant) {
      throw new Error(
        `Cannot calculate the original price for ${item.productName} (${item.selectedWeight}).`,
      )
    }
    return total + variant.mrp * item.quantity
  }, 0)

  const productSubtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  )
  const productDiscount = Math.max(0, totalMRP - productSubtotal)
  const couponDiscount = appliedCoupon
    ? calculateAppliedCouponDiscount(productSubtotal, appliedCoupon)
    : 0
  const qualifiesForFreeDelivery = productSubtotal > FREE_DELIVERY_THRESHOLD
  const deliveryFee = items.length === 0 || qualifiesForFreeDelivery ? 0 : DELIVERY_FEE

  return {
    totalMRP,
    productDiscount,
    productSubtotal,
    couponDiscount,
    deliveryFee,
    totalPayable: Math.max(0, productSubtotal - couponDiscount) + deliveryFee,
    qualifiesForFreeDelivery,
    amountToFreeDelivery: Math.max(
      0,
      FREE_DELIVERY_THRESHOLD + 1 - productSubtotal,
    ),
  }
}
