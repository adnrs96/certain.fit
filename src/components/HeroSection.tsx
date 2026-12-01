import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import HeroProgrammeVisual from "@/components/HeroProgrammeVisual";
import ExpertiseSummary from "@/components/ExpertiseSummary";

const HeroSection = () => (
  <section className="showcase-section" id="programme-introduction" aria-labelledby="certain-system-title">
    <div className="container showcase-system">
      <div className="showcase-copy">
        <p className="showcase-eyebrow">Introducing,</p>
        <h2 id="certain-system-title">The CERTAIN <em>System</em></h2>
        <div className="showcase-body">
          <p>
            <strong>Because life is full of uncertainties. Managing your fitness goals shouldn&apos;t be.</strong>
          </p>
          <p>
            CERTAIN is a structured, personalised programme that brings nutrition,
            movement, sleep and stress management together—built around your food
            preferences, your routine and your life.
          </p>
        </div>
        <div className="showcase-actions">
          <Link className="showcase-secondary" to="/programme">See the programme <ArrowRight aria-hidden="true" size={16} /></Link>
        </div>
      </div>
      <div className="showcase-system-aside">
        <HeroProgrammeVisual />
        <ExpertiseSummary />
      </div>
    </div>
  </section>
);

export default HeroSection;
