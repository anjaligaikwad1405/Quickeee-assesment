import { useState } from 'react'
import { Check, Plus } from 'lucide-react'
import { useCart } from '../../context/CartContext'
import type { Product, ProductVariant } from '../../types/product'

const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

function getDiscountPercent(mrp: number, price: number) {
  return Math.round(((mrp - price) / mrp) * 100)
}

function getBestValueVariant(variants: ProductVariant[]) {
  return variants.reduce((best, variant) =>
    variant.price / variant.grams < best.price / best.grams ? variant : best,
  )
}

function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart()
  const [choosingVariant, setChoosingVariant] = useState(false)
  const [selectedVariant, setSelectedVariant] = useState(product.variants[0])
  const [storyOpen, setStoryOpen] = useState(false)
  const [added, setAdded] = useState(false)
  const bestValueVariant = getBestValueVariant(product.variants)
  const discount = getDiscountPercent(selectedVariant.mrp, selectedVariant.price)

  function confirmAdd() {
    addItem(product, selectedVariant)
    setSelectedVariant(product.variants[0])
    setChoosingVariant(false)
    setAdded(true)
    window.setTimeout(() => setAdded(false), 2400)
  }

  return (
    <article className="product-card">
      <div className={`product-media${storyOpen ? ' product-media--story-open' : ''}`}>
        <img
          src={product.image}
          alt={product.imageAlt}
          loading="lazy"
          className="product-image"
        />
        <div className="product-story">
          <div className="product-story__copy">
            <p className="product-story__title">The Story Behind the Brew</p>
            <p className="product-story__text">{product.story}</p>
            <p className="product-story__detail">
              <span>Origin</span> {product.origin}
            </p>
            <p className="product-story__detail">
              <span>Notes</span> {product.flavourNotes.join(' · ')}
            </p>
          </div>
        </div>
        <button
          type="button"
          className="story-trigger"
          aria-expanded={storyOpen}
          onClick={() => setStoryOpen((open) => !open)}
        >
          {storyOpen ? 'Close story' : 'Discover this brew'}
        </button>
        <span className="product-category">{product.category}</span>
      </div>

      <div className="product-card__body">
        <p className="product-brand">{product.brand}</p>
        <h2 className="product-name">{product.name}</h2>
        <p className="product-description">{product.description}</p>

        <div className="product-price-row" aria-live="polite">
          <span className="product-price">{currency.format(selectedVariant.price)}</span>
          <span className="product-mrp">{currency.format(selectedVariant.mrp)}</span>
          <span className="product-discount">{discount}% off</span>
          <span className="product-price-weight">{selectedVariant.weight}</span>
        </div>

        {choosingVariant ? (
          <div className="variant-picker">
            <p className="variant-picker__label">Choose a pack size</p>
            <div className="variant-options" role="group" aria-label={`${product.name} pack sizes`}>
              {product.variants.map((variant) => {
                const isSelected = selectedVariant.weight === variant.weight
                const isBestValue = variant === bestValueVariant

                return (
                  <button
                    key={variant.weight}
                    type="button"
                    className={`variant-option${isSelected ? ' variant-option--selected' : ''}`}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedVariant(variant)}
                  >
                    <span>{variant.weight}</span>
                    <strong>{currency.format(variant.price)}</strong>
                    {isBestValue && <small>Best Value</small>}
                  </button>
                )
              })}
            </div>
            <button type="button" className="confirm-add-button" onClick={confirmAdd}>
              Confirm Add to Bag
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="add-to-bag-button"
            onClick={() => setChoosingVariant(true)}
          >
            <Plus aria-hidden="true" size={16} />
            Add to Bag
          </button>
        )}

        {added && (
          <p className="added-confirmation" role="status">
            <Check aria-hidden="true" size={14} /> Added to Bag ✓
          </p>
        )}

        <details className="product-details">
          <summary>Brewing notes</summary>
          <p>{product.brewing}</p>
        </details>
      </div>
    </article>
  )
}

export default ProductCard
