export type ProductCategory = 'Flavoured Coffee' | 'Coffee Beans' | 'Tea'

export type ProductVariant = {
  weight: string
  grams: number
  price: number
  mrp: number
}

export type Product = {
  id: string
  brand: 'THE BREW ROOM'
  name: string
  category: ProductCategory
  description: string
  origin: string
  flavourNotes: string[]
  brewing: string
  story: string
  image: string
  imageAlt: string
  mrp: number
  variants: ProductVariant[]
}

export type CartItem = {
  productId: string
  productName: string
  productImage: string
  selectedWeight: string
  price: number
  quantity: number
}

export type AppliedCoupon = {
  code: string
  discountAmount: number
  discountType?: 'percentage' | 'flat'
  discountValue?: number
  maximumDiscount?: number
  minimumOrder?: number
  expiresAt?: string
}
