import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const NotFound = () => (
  <section className="not-found-section" aria-labelledby="not-found-title">
    <div className="container">
      <div className="not-found-card">
        <span className="eyebrow-pill">PAGE NOT FOUND</span>
        <h1 className="section-title" id="not-found-title">404</h1>
        <p className="section-lead">
          This page doesn’t exist—or may have moved. Explore Certain Health’s
          coaching programmes or return to the homepage.
        </p>
        <div className="not-found-actions">
          <Link className="btn-ocean-lg" to="/">
            Back to home <ArrowRight aria-hidden="true" size={16} />
          </Link>
          <Link className="btn-ghost-lg" to="/programme">
            Explore programmes
          </Link>
        </div>
      </div>
    </div>
  </section>
);

export default NotFound;
