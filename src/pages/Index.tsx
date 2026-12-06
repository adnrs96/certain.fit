import ClosingSection from "@/components/ClosingSection";
import HeroSection from "@/components/HeroSection";
import HomeStoryIntro from "@/components/HomeStoryIntro";
import "./Showcase.css";

export default function Index() {
  return (
    <div className="showcase showcase-home">
      <HomeStoryIntro />
      <HeroSection />
      <ClosingSection />
    </div>
  );
}
