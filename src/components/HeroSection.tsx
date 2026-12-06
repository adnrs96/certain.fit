import { Check } from "lucide-react";
import ConversationLink from "@/components/ConversationLink";
import nutritionBackground from "@/assets/certain-nutrition-background.webp";
import certain360Background from "@/assets/certain-360-background.webp";

const programmes = [
  {
    name: "Nutrition",
    id: "certain-nutrition",
    background: nutritionBackground,
    eyebrow: "Our flagship Nutrition Program",
    focus: "What you eat literally changes your body.",
    description: "Personalised nutrition coaching that fits your food preferences, your routine and your real life.",
    features: [
      "Nourishment for your work, relationships and everyday life",
      "Food choices that support normal immune function",
      "Fibre-rich meals that support digestion and regularity",
      "Balanced, satisfying meals and practical portions",
      "Habits that fit your routine and foods you enjoy",
    ],
  },
  {
    name: "360",
    id: "certain-360",
    background: certain360Background,
    eyebrow: "Holistic Nutrition, Movement & Recovering",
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
  <section className="showcase-programmes" id="programme-introduction" aria-label="Coaching programmes">
    {programmes.map(({ name, id, background, eyebrow, focus, description, features }) => (
      <section className={`showcase-programme-panel showcase-programme-panel-${name.toLowerCase()}`} id={id} key={id} aria-labelledby={`${id}-title`}>
        {name === "360" && <span className="showcase-programme-legacy-anchor" id="certain-transform" aria-hidden="true" />}
        <img className="showcase-programme-background" src={background} alt="" aria-hidden="true" loading="lazy" decoding="async" width="1600" height={name === "360" ? "2400" : "2133"} />
        <div className="container showcase-programme-container">
          <div className="showcase-programme-content">
            <p className="showcase-eyebrow">{eyebrow}</p>
            <h2 id={`${id}-title`}>
              Certain <span className="programme-name">{name}<sup className="programme-tm">TM</sup></span>
            </h2>
            <p className="showcase-programme-focus">{focus}</p>
            <p className="showcase-programme-description">{description}</p>
            <h3>What you get with this plan</h3>
            <ul className="showcase-programme-features">
              {features.map(feature => (
                <li key={feature}><Check aria-hidden="true" size={16} /><span>{feature}</span></li>
              ))}
            </ul>
            <ConversationLink className="showcase-primary" label={`Talk about ${name}`} />
          </div>
        </div>
      </section>
    ))}
  </section>
);

export default HeroSection;
