import { ArrowDown, ArrowUpRight, ArrowRight, ClipboardList, Dumbbell, House, Utensils } from "lucide-react";
import { Link } from "react-router-dom";
import homeScreen from "@/assets/app-screenshots/home.webp";
import activeWorkoutScreen from "@/assets/app-screenshots/workout-active.webp";
import programmeScreen from "@/assets/app-screenshots/programme.webp";
import nutritionScreen from "@/assets/app-screenshots/nutrition.webp";
import "./Showcase.css";
import "./AppShowcase.css";

const screens = [
  {
    to: "/app",
    title: "Home",
    detail: "See your daily targets and open your plan.",
    icon: House,
    image: homeScreen,
    imageWidth: 780,
    imageHeight: 1800,
    alt: "Actual Certain Home screen showing daily targets and a programme shortcut",
  },
  {
    to: "/app/workouts",
    title: "Workouts",
    detail: "Follow a guided plan or build your own. Log sets and watch form demos on iOS.",
    icon: Dumbbell,
    image: activeWorkoutScreen,
    imageWidth: 1206,
    imageHeight: 2622,
    alt: "Actual Certain iOS workout in progress showing the elapsed timer, exercise sets and Finish workout button",
  },
  {
    to: "/app/programme?view=plan",
    title: "My programme",
    detail: "See your week, open a workout and check off habits.",
    icon: ClipboardList,
    image: programmeScreen,
    imageWidth: 780,
    imageHeight: 1800,
    alt: "Actual Certain programme screen showing the training week and a selected day",
  },
  {
    to: "/app/nutrition",
    title: "Nutrition",
    detail: "Log Indian foods, save recipes and scan packaged foods.",
    note: "See when your food log suggests a vitamin or mineral may be trending low.",
    icon: Utensils,
    image: nutritionScreen,
    imageWidth: 780,
    imageHeight: 1800,
    alt: "Actual Certain Nutrition screen with calories, macros and the food diary",
  },
];

export default function CertainApp() {
  return (
    <div className="showcase app-showcase">
      <section className="showcase-hero showcase-app-hero container" aria-labelledby="certain-app-title">
        <div className="showcase-copy">
          <p className="showcase-eyebrow">Your coaching companion</p>
          <h1 id="certain-app-title">Certain <em>App.</em></h1>
          <p>Your training week, daily habits and nutrition targets in one place.</p>
          <div className="showcase-actions">
            <Link className="showcase-primary" to="/app">Explore app preview <ArrowRight aria-hidden="true" size={17} /></Link>
            <a className="showcase-secondary" href="#app-features">See the screens <ArrowDown aria-hidden="true" size={16} /></a>
          </div>
          <p className="app-preview-note">Actual app screens. A closer look at your everyday companion.</p>
        </div>
        <div className="app-screenshot-stack">
          <figure className="app-hero-screen app-hero-screen-secondary">
            <img src={nutritionScreen} alt="Certain's actual nutrition diary screen" width="780" height="1800" />
            <figcaption>Your food, understood.</figcaption>
          </figure>
          <figure className="app-hero-screen">
            <img src={activeWorkoutScreen} alt="Certain's actual started workout with the running elapsed timer" width="1206" height="2622" />
            <figcaption>Your workout, in motion.</figcaption>
          </figure>
        </div>
      </section>

      <section className="showcase-section app-screen-section" id="app-features" aria-labelledby="app-features-title">
        <div className="container">
          <p className="showcase-eyebrow">A look inside</p>
          <h2 id="app-features-title">Made for your <em>real life.</em></h2>
          <p className="app-screen-intro">Four screens. One place to keep moving forward.</p>
          <div className="app-screen-grid">
            {screens.map(({ to, title, detail, note, icon: Icon, image, imageWidth, imageHeight, alt }) => (
              <Link className="app-screen-card" to={to} key={to}>
                <div className="app-screen-image">
                  <img src={image} alt={alt} width={imageWidth} height={imageHeight} loading="lazy" decoding="async" />
                </div>
                <div className="app-screen-heading">
                  <Icon aria-hidden="true" size={18} />
                  <h3>{title}</h3>
                  <ArrowUpRight aria-hidden="true" size={18} />
                </div>
                <p>{detail}</p>
                {note && <p>{note}</p>}
              </Link>
            ))}
          </div>
          <p className="app-screen-disclaimer">
            Actual screenshots from Certain for iOS and the web preview, using example data.
            Workout logging and form demos use the installed Certain iOS app.
          </p>
        </div>
      </section>
    </div>
  );
}
