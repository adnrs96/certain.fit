import type { ReactNode } from "react";
import { Check } from "lucide-react";
import ConversationLink from "@/components/ConversationLink";
import nutritionBackground from "@/assets/certain-nutrition-background.webp";
import certain360Background from "@/assets/certain-360-background.webp";

type ProgrammeFeature = { id: string; content: ReactNode };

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
    eyebrow: "Our flagship Personal Nutrition Programme",
    focus: "What you eat literally changes your body and mind",
    description: "There is no single perfect diet which works for everyone. We will design the right fuel for your body around your limitations and life.",
    features: [
      { id: "energy", content: <><strong>More energy</strong> to take on life&apos;s bigger challenges</> },
      { id: "gut", content: <><strong>A happier gut</strong> and more comfortable digestion</> },
      { id: "sleep", content: <><strong>Deeper sleep</strong> and refreshing mornings</> },
      { id: "cravings", content: <><strong>Freedom from constant cravings</strong> and emotional eating</> },
      { id: "body", content: <><strong>A healthier body</strong> without restrictive dieting</> },
      { id: "clarity", content: <><strong>Better mood, focus</strong> and everyday mental clarity</> },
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
            Everything in <strong className="programme-name">Certain Nutrition<sup className="feature-tm">TM</sup></strong>, plus
          </>
        ),
      },
      { id: "confidence", content: <><strong>Feel stronger, fitter and more confident</strong> in your body</> },
      { id: "muscle", content: <><strong>Build lean muscle</strong> and develop a stronger physique</> },
      { id: "strength", content: <><strong>Improve strength</strong> and everyday physical performance</> },
      { id: "stamina", content: <><strong>Increase stamina</strong> and exercise capacity</> },
      { id: "mobility", content: <><strong>Improve posture, mobility</strong> and movement quality</> },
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
              {features.map(({ id: featureId, content }) => (
                <li key={featureId}><Check aria-hidden="true" size={16} /><span>{content}</span></li>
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
