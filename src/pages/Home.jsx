
import "../styles/Home.css";
import swappLogo from "../assets/swapp-logo.png";

function Home() {
  return (
    <div className="home-page">
      <section className="home-hero">
        <div className="home-hero-content">
          <img
            src={swappLogo}
            alt="SWAPP - Community exchange"
            className="home-logo"
          />

          <div className="home-hero-text">
            <p className="home-eyebrow home-hero-eyebrow">
              Cádiz · Community · Exchange
            </p>

            <h1>
              What you no longer need
              <span> could be exactly what someone else needs.</span>
            </h1>

            <div className="home-buttons">
              <a href="/items" className="home-button primary">
                Explore items
              </a>

              <a href="/services" className="home-button secondary">
                Discover services
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="home-intro">
        <p className="home-description">
          SWAPP connects people in Cádiz to exchange things, share skills
          and build a more connected community. No money. Just people.
        </p>

        <p className="home-eyebrow">
          A different way of living together
        </p>

        <h2>
          Less waste.
          <span> More community.</span>
        </h2>

        <p>
          Share what you have, offer what you know and find what you need
          through the people around you.
        </p>
      </section>

      <section className="home-sections">
        <a href="/items" className="home-card">
          <span className="home-card-number">01</span>
          <h3>Things</h3>
          <p>Give away or exchange things that deserve a second life.</p>
          <span className="home-card-link">Explore items →</span>
        </a>

        <a href="/services" className="home-card">
          <span className="home-card-number">02</span>
          <h3>Skills & services</h3>
          <p>Share your skills or find someone who can help.</p>
          <span className="home-card-link">Explore services →</span>
        </a>

        <a href="/requests" className="home-card">
          <span className="home-card-number">03</span>
          <h3>Community</h3>
          <p>Ask for help, offer help and connect with your neighbours.</p>
          <span className="home-card-link">See requests →</span>
        </a>
      </section>
    </div>
  );
}

export default Home;
