import { Activity, ArrowDown, ArrowUpRight, ArrowRight, CalendarDays, ClipboardList, Dumbbell, House, Music2, Timer, Utensils, Video } from "lucide-react";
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
    alt: "Certain iOS example workout with completed sets, logged weights and reps, the elapsed timer and a music-reactive mountain wallpaper",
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
    imageWidth: 1206,
    imageHeight: 2622,
    alt: "Certain iOS example nutrition diary with logged meals, calories, protein, carbs and fats over a music-reactive mountain wallpaper",
  },
];

const capabilities = [
  {
    title: "Train your way",
    detail: "Choose a goal-based programme, build your own split, or start a saved routine. Keep your training week and everyday habits together.",
    icon: CalendarDays,
  },
  {
    title: "Make every set count",
    detail: "Log weights and reps, see your previous sets, swap exercises, and keep workout and rest timers close at hand.",
    icon: Timer,
  },
  {
    title: "Understand your food",
    detail: "Log Indian foods, scan barcodes, save recipes, and follow calories, macros and micronutrient trends.",
    icon: Utensils,
  },
  {
    title: "See your progress",
    detail: "Review workout history, lifting records, body measurements and progress photos. Keep the bigger picture in view.",
    icon: Activity,
  },
  {
    title: "Find your form",
    detail: "Open exercise demos and guides without leaving your workout, with guided camera practice for selected exercises.",
    icon: Video,
  },
  {
    title: "Bring your personality",
    detail: "Choose your colour theme, or let Adaptive Appearance follow your now-playing artwork from Apple Music and connected music sources.",
    icon: Music2,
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
          <p className="app-preview-note">Actual app screens, populated with example data and a music-reactive wallpaper.</p>
        </div>
        <div className="app-screenshot-stack">
          <figure className="app-hero-screen app-hero-screen-secondary">
            <img src={nutritionScreen} alt="Certain's nutrition diary with example meals and populated calorie and macro totals" width="1206" height="2622" />
            <figcaption>Your food, understood.</figcaption>
          </figure>
          <figure className="app-hero-screen">
            <img src={activeWorkoutScreen} alt="Certain's started workout with example weights and reps, the running timer and a music-reactive wallpaper" width="1206" height="2622" />
            <figcaption>Your workout, in motion.</figcaption>
          </figure>
        </div>
      </section>

      <section className="app-capabilities-section container" aria-labelledby="app-capabilities-title">
        <div className="app-capabilities-intro">
          <p className="showcase-eyebrow">The everyday essentials</p>
          <h2 id="app-capabilities-title">More than a <em>workout log.</em></h2>
          <p>A little structure for your health. More room for the rest of your life.</p>
        </div>
        <div className="app-capabilities-grid">
          {capabilities.map(({ title, detail, icon: Icon }) => (
            <article className="app-capability" key={title}>
              <Icon aria-hidden="true" size={21} strokeWidth={1.5} />
              <h3>{title}</h3>
              <p>{detail}</p>
            </article>
          ))}
        </div>
        <p className="app-capabilities-note">The web preview covers your plan and food diary. Workout logging, camera practice and music-reactive appearance are iOS features.</p>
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
            The wallpaper demonstrates how Adaptive Appearance responds to music; it is not actual album artwork.
          </p>
          <p className="app-screen-credit">
            Example wallpaper: <a href="https://www.pexels.com/photo/mountain-ranges-during-orange-sunset-904269/" target="_blank" rel="noreferrer">Rohit Gangwar / Pexels</a>
            {" "}&middot; <a href="https://www.pexels.com/license/" target="_blank" rel="noreferrer">Free-use licence</a>.
          </p>
        </div>
      </section>
    </div>
  );
}
