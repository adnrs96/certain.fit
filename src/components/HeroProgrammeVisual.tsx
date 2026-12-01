import { ArrowUpRight, BookOpen, Check, MessageCircle, Smartphone, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import { certainAppPath } from "@/lib/site-pages";

const HeroProgrammeVisual = () => (
  <figure className="showcase-system-preview" aria-label="Example daily plan and Growth Journal">
    <div className="showcase-system-links">
      <Link className="showcase-card showcase-day-card" to={certainAppPath}>
        <Smartphone className="showcase-card-icon" aria-hidden="true" size={20} />
        <ArrowUpRight className="showcase-card-arrow" aria-hidden="true" size={16} />
        <strong>Your day</strong>
        <ul role="list">
          {["Food", "Movement", "Check-in"].map((item) => (
            <li key={item}><Check aria-hidden="true" size={14} /> {item}</li>
          ))}
        </ul>
        <span>One next step.</span>
      </Link>
      <Link className="showcase-card showcase-journal-card" to="/journal">
        <BookOpen className="showcase-card-icon" aria-hidden="true" size={20} />
        <ArrowUpRight className="showcase-card-arrow" aria-hidden="true" size={16} />
        <strong>The Growth Journal</strong>
        <span><Zap aria-hidden="true" size={13} /> CERTAIN</span>
      </Link>
    </div>
    <figcaption><MessageCircle aria-hidden="true" size={15} /> Check-ins with Akshat</figcaption>
  </figure>
);

export default HeroProgrammeVisual;
