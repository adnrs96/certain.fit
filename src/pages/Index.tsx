import { ArrowDownRight, Dumbbell, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import ClosingSection from "@/components/ClosingSection";
import HeroSection from "@/components/HeroSection";
import HomeStoryIntro from "@/components/HomeStoryIntro";
import ProgrammeSection from "@/components/ProgrammeSection";
import { certainAppPath } from "@/lib/site-pages";
import "./Showcase.css";

const paths = [
  { to: certainAppPath, title: "Certain App", description: "See your plan, start a workout and track your progress.", icon: Dumbbell },
  { to: "/coach", title: "Meet Akshat", description: "The story behind Certain and the coach in your corner.", icon: UserRound },
];

export default function Index() {
  return (
    <div className="showcase showcase-home">
      <HomeStoryIntro />
      <HeroSection />
      <ProgrammeSection showDetailsLink appearance="showcase" />

      <section className="showcase-section" aria-labelledby="home-explore-title">
        <div className="container">
          <h2 id="home-explore-title">Explore Certain</h2>
          <div className="showcase-cards">
            {paths.map(({ to, title, description, icon: Icon }) => (
              <Link className="showcase-card" to={to} key={to}>
                <Icon className="showcase-card-icon" aria-hidden="true" size={23} />
                <ArrowDownRight className="showcase-card-arrow" aria-hidden="true" size={18} />
                <h3>{title}</h3>
                <p>{description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <ClosingSection />
    </div>
  );
}
