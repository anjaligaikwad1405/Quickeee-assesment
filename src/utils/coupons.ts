import type { AppliedCoupon } from '../types/product'
import type { Coupon } from '../types/coupon'
import { calculateCouponDiscount } from './pricing'

export type CouponAvailability =
  | { status: 'expired' }
  | { status: 'empty' }
  | { status: 'minimum'; amountRemaining: number }
  | { status: 'available'; saving: number }

export function isCouponExpired(coupon: Coupon, now = new Date()) {
  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-')
  return coupon.expiresAt < today
}

export function getCouponAvailability(
  coupon: Coupon,
  subtotal: number,
  hasItems: boolean,
  now = new Date(),
): CouponAvailability {
  if (isCouponExpired(coupon, now)) return { status: 'expired' }
  if (!hasItems) return { status: 'empty' }
  if (subtotal < coupon.minimumOrder) {
    return {
      status: 'minimum',
      amountRemaining: coupon.minimumOrder - subtotal,
    }
  }
  return {
    status: 'available',
    saving: calculateCouponDiscount(subtotal, coupon),
  }
}

export function toAppliedCoupon(coupon: Coupon, subtotal: number): AppliedCoupon {
  return {
    code: coupon.code,
    discountAmount: calculateCouponDiscount(subtotal, coupon),
    discountType: coupon.discountType,
    discountValue: coupon.discountValue,
    maximumDiscount: coupon.maximumDiscount,
    minimumOrder: coupon.minimumOrder,
    expiresAt: coupon.expiresAt,
  }
}
