import { useMemo, useState } from 'react'
import ProductCard from '../components/common/ProductCard'
import { products } from '../data/products'
import type { Product, ProductCategory } from '../types/product'

type CategoryFilter = ProductCategory | 'All'
type SortOption = 'recommended' | 'price-ascending' | 'price-descending' | 'discount'

const filters: CategoryFilter[] = ['All', 'Flavoured Coffee', 'Coffee Beans', 'Tea']

const sortLabels: Record<SortOption, string> = {
  recommended: 'Recommended',
  'price-ascending': 'Price: Low to High',
  'price-descending': 'Price: High to Low',
  discount: 'Biggest Discount',
}

function isSortOption(value: string): value is SortOption {
  return (
    value === 'recommended' ||
    value === 'price-ascending' ||
    value === 'price-descending' ||
    value === 'discount'
  )
}

function defaultVariant(product: Product) {
  return product.variants[0]
}

function discountPercent(product: Product) {
  const variant = defaultVariant(product)
  return ((variant.mrp - variant.price) / variant.mrp) * 100
}

function ProductListingPage() {
  const [category, setCategory] = useState<CategoryFilter>('All')
  const [sort, setSort] = useState<SortOption>('recommended')

  const visibleProducts = useMemo(() => {
    const filtered = products.filter(
      (product) => category === 'All' || product.category === category,
    )

    if (sort === 'recommended') return filtered

    return [...filtered].sort((a, b) => {
      if (sort === 'price-ascending') {
        return defaultVariant(a).price - defaultVariant(b).price
      }
      if (sort === 'price-descending') {
        return defaultVariant(b).price - defaultVariant(a).price
      }
      return discountPercent(b) - discountPercent(a)
    })
  }, [category, sort])

  function resetControls() {
    setCategory('All')
    setSort('recommended')
  }

  return (
    <main className="catalog-page">
      <section className="catalog-intro" aria-labelledby="catalog-heading">
        <p className="eyebrow">Good things, freshly brewed</p>
        <h1 id="catalog-heading">Find your perfect <em>brew.</em></h1>
        <p>From comforting classics to something a little different.</p>
        <span className="catalog-count" aria-live="polite">
          {visibleProducts.length} {visibleProducts.length === 1 ? 'product' : 'products'}
        </span>
      </section>

      <section className="catalog-controls" aria-label="Filter and sort products">
        <div className="category-filters" role="group" aria-label="Filter by category">
          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              className={`category-filter${category === filter ? ' category-filter--active' : ''}`}
              aria-pressed={category === filter}
              onClick={() => setCategory(filter)}
            >
              {filter}
            </button>
          ))}
        </div>

        <div className="catalog-sort">
          {category !== 'All' || sort !== 'recommended' ? (
            <button type="button" className="clear-filters" onClick={resetControls}>
              Clear filters
            </button>
          ) : null}
          <label htmlFor="product-sort">Sort by</label>
          <select
            id="product-sort"
            value={sort}
            onChange={(event) => {
              if (isSortOption(event.target.value)) setSort(event.target.value)
            }}
          >
            {Object.entries(sortLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </section>

      <section className="product-grid" aria-label="Products">
        {visibleProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </section>
    </main>
  )
}

export default ProductListingPage
