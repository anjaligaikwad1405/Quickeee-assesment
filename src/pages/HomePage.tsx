import { ArrowDownRight } from 'lucide-react'
import { Link } from 'react-router-dom'

function HomePage() {
  return (
    <main>
      <section
        className="hero-section grid grid-cols-1 md:grid-cols-2"
        aria-labelledby="hero-title"
      >
        <div className="hero-copy">
          <p className="eyebrow">A little moment, just for you</p>
          <h1 id="hero-title">Your day deserves a <em>better brew.</em></h1>
          <p className="hero-description">
            Good coffee. Beautiful teas. Little moments of happiness.
          </p>
          <a className="text-link" href="#our-story">
            Find your moment <ArrowDownRight aria-hidden="true" size={17} />
          </a>
        </div>

        <figure className="hero-image">
          <img
            src="https://images.unsplash.com/photo-1568183703150-f362d97f1328?auto=format&fit=crop&w=1500&q=85"
            alt="A cup of freshly brewed coffee, croissants, and scattered coffee beans on a wooden table"
            fetchPriority="high"
          />
          <figcaption>Coffee, croissants, and a slower morning.</figcaption>
        </figure>

        <Link className="primary-button" to="/shop">
          Start your journey with us
        </Link>
      </section>

      <section className="story-section" id="our-story" aria-label="Our story">
        <p className="eyebrow">A pause worth taking</p>
        <p className="closing-line">Brew something beautiful today.</p>
        <p className="story-copy">
          Thoughtfully chosen coffee and tea for the everyday rituals that make
          a day feel like yours.
        </p>
      </section>
    </main>
  )
}

export default HomePage
