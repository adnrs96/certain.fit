import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import TransformationPhotos from "@/components/TransformationPhotos";
import ConversationLink from "@/components/ConversationLink";
import akshatPortrait from "@/assets/akshat-hero-colour-corrected.webp";
import runningBackdrop from "@/assets/hero-running-background.webp";

const HomeStoryIntro = () => (
  <section className="editorial-home-hero" id="top" aria-labelledby="home-story-title">
    <div className="editorial-hero-scene">
      <img className="editorial-hero-nature" src={runningBackdrop} alt="" aria-hidden="true" />
      <div className="container editorial-hero-grid">
        <div className="showcase-copy">
          <h1 id="home-story-title">
            The Best Version of Yourself
          </h1>
          <p className="editorial-hero-subtext">is only a decision away</p>
          <div className="showcase-body">
            <p>
              I help people in stressful jobs like tech transform into their best
              selves. Having lost 40+ kg myself, I truly believe obesity is more
              than a diet problem.
            </p>
          </div>
          <div className="showcase-actions">
            <ConversationLink className="showcase-primary" label="Get in touch" />
            <Link className="showcase-secondary" to="/coach">Read my story <ArrowRight aria-hidden="true" size={16} /></Link>
          </div>
        </div>
        <figure className="editorial-hero-portrait">
          <img src={akshatPortrait} alt="Akshat, founder of Certain Fitness, after his transformation" width="1086" height="1448" />
          <figcaption>Akshat · Founder, Certain Fitness</figcaption>
        </figure>
      </div>
    </div>
    <div className="container editorial-story">
      <div className="editorial-story-copy">
        <p className="showcase-eyebrow">The story behind Certain</p>
        <h2>Built on lived experience.</h2>
        <div className="showcase-body">
          <p>
            At <strong>Certain Fitness</strong>, our mission is to help people
            reclaim their <strong>health, physical capabilities, confidence</strong>{" "}
            and <strong>freedom</strong> through a simple, curated system.
          </p>
        </div>
      </div>
      <div className="showcase-story-photos">
        <p>FAANG Senior SWE</p>
        <TransformationPhotos beforeCaption="Before" afterCaption="Now" />
      </div>
    </div>
  </section>
);

export default HomeStoryIntro;
