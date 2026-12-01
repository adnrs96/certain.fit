import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import TransformationPhotos from "@/components/TransformationPhotos";
import ConversationLink from "@/components/ConversationLink";

const HomeStoryIntro = () => (
  <section className="showcase-hero showcase-story container" id="top" aria-labelledby="home-story-title">
    <div className="showcase-copy">
      <p className="showcase-eyebrow">Hi, I&apos;m Akshat</p>
      <h1 id="home-story-title">
        <span>I want to help you become</span>{" "}
        <em>The Best Version of Yourself</em>
      </h1>
      <div className="showcase-body">
        <p>
          I help people in stressful jobs like tech transform into their best
          selves. Having lost 40+ kg myself, I truly believe obesity is more
          than a diet problem.
        </p>
        <p>
          At <strong>Certain Fitness</strong>, our mission is to help people
          reclaim their <strong>health, physical capabilities, confidence</strong>{" "}
          and <strong>freedom</strong> through a simple, curated system.
        </p>
      </div>
      <div className="showcase-actions">
        <ConversationLink className="showcase-primary" label="Get in touch" />
        <Link className="showcase-secondary" to="/coach">Read my story <ArrowRight aria-hidden="true" size={16} /></Link>
      </div>
    </div>
    <div className="showcase-story-photos">
      <p>FAANG Senior SWE</p>
      <TransformationPhotos beforeCaption="Before" afterCaption="Now" />
    </div>
  </section>
);

export default HomeStoryIntro;
