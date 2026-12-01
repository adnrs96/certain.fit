import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import ConversationLink from "@/components/ConversationLink";

const ClosingSection = () => (
  <section className="showcase-section showcase-closing" aria-labelledby="closing-title">
    <div className="container">
      <div className="showcase-closing-card">
        <h2 id="closing-title">
          Your weight-loss journey.{" "}
          <em>Built on understanding you.</em>
        </h2>
        <p>
          Food, movement, sleep, stress—and the life around them. Together, we
          learn what works for you and build the skills to keep adapting, long
          after coaching.
        </p>
        <div className="showcase-actions">
          <ConversationLink className="showcase-primary" />
          <Link className="showcase-secondary" to="/timeline">
            How long will it take me? <ArrowRight aria-hidden="true" size={16} />
          </Link>
        </div>
      </div>
    </div>
  </section>
);

export default ClosingSection;
