import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import TransformationPhotos from "@/components/TransformationPhotos";
import ConversationLink from "@/components/ConversationLink";
import akshatPortrait from "@/assets/akshat-hero-colour-corrected.webp";
import akshatBefore from "@/assets/akshat-then.jpg";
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
        <div className="editorial-hero-transition" role="group" aria-label="Akshat's before and now transformation">
          <figure className="editorial-hero-portrait editorial-hero-portrait-before">
            <img src={akshatBefore} alt="Akshat on his 27th birthday, before his transformation" width="900" height="1200" />
            <figcaption>Before</figcaption>
          </figure>
          <svg className="editorial-hero-transition-arrow" viewBox="0 0 180 110" fill="none" aria-hidden="true" focusable="false">
            <path d="M14 18C82 0 145 36 154 100M142 88l12 12 8-16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <figure className="editorial-hero-portrait editorial-hero-portrait-after">
            <img src={akshatPortrait} alt="Akshat, founder of Certain, after his transformation" width="1086" height="1448" />
            <figcaption>Now · Akshat, founder</figcaption>
          </figure>
        </div>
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
