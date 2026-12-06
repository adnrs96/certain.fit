import { ArrowRight, Check, Dumbbell, Utensils } from "lucide-react";
import { Link } from "react-router-dom";
import HeroProgrammeVisual from "@/components/HeroProgrammeVisual";
import ExpertiseSummary from "@/components/ExpertiseSummary";
import ConversationLink from "@/components/ConversationLink";

const programmes = [
  {
    name: "Nutrition",
    icon: Utensils,
    focus: "Build a better relationship with food",
    description: "Personalised nutrition coaching that fits your food preferences, your routine and your real life.",
    features: [
      "A food plan built around your real week",
      "Practical food choices, without an all-or-nothing mindset",
      "Nutrition habits you can keep for the long term",
    ],
  },
  {
    name: "Transform",
    icon: Dumbbell,
    focus: "Bring your whole lifestyle together",
    description: "Nutrition, movement, sleep and stress management, connected in one personalised plan.",
    features: [
      "Nutrition coaching alongside a movement plan",
      "Sleep, stress and recovery support",
      "Your Growth Journal, from My Story to My Future",
    ],
  },
];

const HeroSection = () => (
  <section className="showcase-section showcase-programmes" id="programme-introduction" aria-labelledby="home-programmes-title">
    <div className="container">
      <p className="showcase-eyebrow">Two ways to work together</p>
      <h2 id="home-programmes-title">Choose your programme</h2>
      <div className="showcase-programme-grid">
        {programmes.map(({ name, icon: Icon, focus, description, features }) => (
          <article className="showcase-programme-card" key={name} aria-labelledby={`programme-${name.toLowerCase()}-title`}>
            <Icon className="showcase-card-icon" aria-hidden="true" size={28} />
            <h3 id={`programme-${name.toLowerCase()}-title`}>Certain <span>{name}</span></h3>
            <p className="showcase-programme-focus">{focus}</p>
            <p className="showcase-programme-description">{description}</p>
            <ul className="showcase-programme-features">
              {features.map(feature => (
                <li key={feature}><Check aria-hidden="true" size={16} /><span>{feature}</span></li>
              ))}
            </ul>
            <ConversationLink className="showcase-primary" label={`Talk about ${name}`} />
          </article>
        ))}
      </div>
      <div className="showcase-system showcase-programme-support">
        <div className="showcase-copy">
          <h3>Personally guided by Akshat.</h3>
          <div className="showcase-body">
            <p>
              Work directly with me from Day 0, with daily check-ins for your
              first 14 days, weekly video calls after that and a progress review
              every 4 weeks.
            </p>
            <p>
              WhatsApp support, 9 AM–9 PM IST every day, including weekends.
              Build your &ldquo;making it last&rdquo; plan for life on your own.
            </p>
          </div>
          <div className="showcase-actions">
            <Link className="showcase-secondary" to="/programme">How coaching works <ArrowRight aria-hidden="true" size={16} /></Link>
          </div>
          <p className="showcase-programme-note">Starting a conversation is free, with no obligation.</p>
        </div>
        <div className="showcase-system-aside">
          <HeroProgrammeVisual />
          <ExpertiseSummary />
        </div>
      </div>
    </div>
  </section>
);

export default HeroSection;
