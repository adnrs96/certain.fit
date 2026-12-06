import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { coachCredentials } from "@/lib/coach-credentials";
import nfnaLogo from "@/assets/nfna-logo.png";
import precisionNutritionLogo from "@/assets/precision-nutrition-logo.png";
import "./ExpertiseSummary.css";

const providers = [
  { label: "National Fitness & Nutrition Academy", logo: nfnaLogo, width: 1080, height: 455 },
  { label: "Precision Nutrition", logo: precisionNutritionLogo, width: 615, height: 93 },
];

const ExpertiseSummary = () => (
  <aside className="hero-expertise" aria-labelledby="hero-expertise-title">
    <h2 id="hero-expertise-title">
      <Link to="/coach#qualifications">
        Relevant coaching qualifications
        <ArrowUpRight size={14} aria-hidden="true" />
      </Link>
    </h2>
    <ul>
      {providers.map(({ label, logo, width, height }) => (
        <li key={label}>
          <div className="expertise-logo">
            <img src={logo} alt={label} width={width} height={height} loading="lazy" decoding="async" />
          </div>
          <p>{label}</p>
          <ul className="expertise-topics">
            {coachCredentials.filter((credential) => credential.providerLabel === label).map((credential) => (
              <li key={credential.title}>{credential.title}</li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  </aside>
);

export default ExpertiseSummary;
