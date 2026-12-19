export type CouponDiscountType = 'percentage' | 'flat'

export type Coupon = {
  id: string
  code: string
  discountType: CouponDiscountType
  discountValue: number
  maximumDiscount?: number
  minimumOrder: number
  expiresAt: string
  description: string
  offerLabel: string
}
