import type { ReactNode } from "react";
import { Check } from "lucide-react";
import ConversationLink from "@/components/ConversationLink";
import nutritionBackground from "@/assets/certain-nutrition-background.webp";
import certain360Background from "@/assets/certain-360-background.webp";

type ProgrammeFeature = string | { id: string; content: ReactNode };

const programmes: {
  name: string;
  id: string;
  background: string;
  eyebrow: string;
  focus: string;
  description: string;
  features: ProgrammeFeature[];
}[] = [
  {
    name: "Nutrition",
    id: "certain-nutrition",
    background: nutritionBackground,
    eyebrow: "Our flagship Nutrition Program",
    focus: "What you eat literally changes your body.",
    description: "Personalised nutrition coaching that fits your food preferences, your routine and your real life.",
    features: [
      "More energy to take on life's bigger challenges",
      "A happier gut and more comfortable digestion",
      "Deeper sleep and refreshing mornings",
      "Freedom from constant cravings and emotional eating",
      "A healthier body without restrictive dieting",
      "Better mood, focus and everyday mental clarity",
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
      {
        id: "everything-in-certain-nutrition",
        content: (
          <>
            Everything in <span className="programme-name">Certain Nutrition<sup className="feature-tm">TM</sup></span>, plus
          </>
        ),
      },
      "Feel stronger, fitter and more confident in your body",
      "Build lean muscle and develop a stronger physique",
      "Improve strength and everyday physical performance",
      "Increase stamina and exercise capacity",
      "Improve posture, mobility and movement quality",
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
              {features.map(feature => {
                const key = typeof feature === "string" ? feature : feature.id;
                const content = typeof feature === "string" ? feature : feature.content;
                return (
                  <li key={key}><Check aria-hidden="true" size={16} /><span>{content}</span></li>
                );
              })}
            </ul>
            <ConversationLink className="showcase-primary" label={`Talk about ${name}`} />
          </div>
        </div>
      </section>
    ))}
  </section>
);

export default HeroSection;
