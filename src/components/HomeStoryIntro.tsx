import { Link } from "react-router-dom";
import TransformationPhotos from "@/components/TransformationPhotos";
import ConversationLink from "@/components/ConversationLink";
import akshatPortrait from "@/assets/akshat-transformation-after.webp";
import "./HomeStoryIntro.css";

const HomeStoryIntro = () => (
  <section className="home-story" id="top" aria-labelledby="home-story-title">
    <div className="home-story-opening">
      <img className="home-story-backdrop" src={akshatPortrait} alt="" aria-hidden="true" />
      <div className="container home-story-opening-content">
        <p className="home-story-audience">Hi, I&apos;m Akshat</p>
        <h1 className="home-story-title" id="home-story-title">
          <span className="home-story-title-lead">I want to help you become</span>
          <span className="home-story-title-main">The Best Version of Yourself</span>
        </h1>
        <ul className="home-story-outcomes" aria-label="Our mission">
          <li>Health</li>
          <li>Confidence</li>
          <li>Freedom</li>
        </ul>
        <div className="home-story-action">
          <ConversationLink className="btn-ocean-lg" label="Get in touch" />
          <Link className="btn-ghost-lg" to="/coach">Read my story →</Link>
        </div>
      </div>
    </div>
    <div className="container home-story-grid">
      <div className="home-story-copy">
        <div className="home-story-summary">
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
      </div>
      <div className="home-story-visual">
        <p className="home-story-photo-note">
          <span>FAANG Senior SWE</span>
          <svg viewBox="0 0 64 48" aria-hidden="true">
            <path
              d="M4 10c24-8 49 6 46 32m-9-9 9 9 8-10"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </p>
        <TransformationPhotos beforeCaption="Before" afterCaption="Now" />
      </div>
    </div>
  </section>
);

export default HomeStoryIntro;
