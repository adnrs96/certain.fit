import { ArrowDown, ArrowDownRight, ArrowRight, CalendarDays, Check, ChevronRight, ClipboardList, Dumbbell, House, Utensils, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import "./Showcase.css";

const screens = [
  { to: "/app", title: "Home", detail: "See your daily targets and open your plan.", icon: House },
  { to: "/app/workouts", title: "Workouts", detail: "Log sets and track personal bests on iOS.", icon: Dumbbell },
  { to: "/app/programme", title: "My programme", detail: "See your week, open a workout and check off habits.", icon: ClipboardList },
  {
    to: "/app/nutrition",
    title: "Nutrition",
    detail: "Check calories, protein and steps against your goals.",
    planned: "Get a heads-up when your food logs suggest you may not be getting enough of certain vitamins or minerals.",
    icon: Utensils,
  },
];

function AppVisual() {
  const days = [
    { day: "MON", date: 9, routine: "Push day", done: true },
    { day: "TUE", date: 10, routine: "Rest day", done: false },
    { day: "WED", date: 11, routine: "Pull day", done: false },
    { day: "THU", date: 12, routine: "Rest day", done: false },
    { day: "FRI", date: 13, routine: "Legs & core", done: false },
  ];

  return (
    <div className="showcase-app-visual" aria-hidden="true">
      <div className="showcase-phone">
        <div className="showcase-phone-brand"><Zap size={15} fill="currentColor" /> CERTAIN</div>
        <div className="showcase-phone-title">My programme</div>
        <div className="showcase-phone-calendar">
          <div className="showcase-phone-week">This week <CalendarDays size={14} /></div>
          {days.map(({ day, date, routine, done }) => (
            <div className={`showcase-phone-day ${routine === "Rest day" ? "" : "showcase-phone-training"}`} key={day}>
              <span>{day}<strong>{date}</strong></span>
              <span>{routine}</span>
              {done ? <Check size={14} /> : routine !== "Rest day" ? <ChevronRight size={14} /> : null}
            </div>
          ))}
        </div>
        <div className="showcase-phone-nav">
          {screens.map(({ title, icon: Icon }) => <span key={title}><Icon size={16} /></span>)}
        </div>
      </div>
      <div className="showcase-workout-card">
        <p><Dumbbell size={16} /> Workout details</p>
        <strong>Pull day</strong>
        <span>Back &amp; biceps</span>
        <div>Start workout <ArrowRight size={15} /></div>
      </div>
    </div>
  );
}

export default function CertainApp() {
  return (
    <div className="showcase">
      <section className="showcase-hero showcase-app-hero container" aria-labelledby="certain-app-title">
        <div className="showcase-copy">
          <p className="showcase-eyebrow">Your coaching companion</p>
          <h1 id="certain-app-title">Certain <em>App.</em></h1>
          <p>Your training week, daily habits and nutrition targets in one place.</p>
          <div className="showcase-actions">
            <Link className="showcase-primary" to="/app">Explore app preview <ArrowRight aria-hidden="true" size={17} /></Link>
            <a className="showcase-secondary" href="#app-features">See features <ArrowDown aria-hidden="true" size={16} /></a>
          </div>
        </div>
        <AppVisual />
      </section>

      <section className="showcase-section" id="app-features" aria-labelledby="app-features-title">
        <div className="container">
          <h2 id="app-features-title">Inside the app</h2>
          <div className="showcase-cards showcase-feature-grid">
            {screens.map(({ to, title, detail, planned, icon: Icon }) => (
              <Link className="showcase-card" to={to} key={to}>
                <Icon className="showcase-card-icon" aria-hidden="true" size={23} />
                <ArrowDownRight className="showcase-card-arrow" aria-hidden="true" size={18} />
                <h3>{title}</h3>
                <p>{detail}</p>
                {planned && <p><strong>Planned:</strong> {planned}</p>}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
