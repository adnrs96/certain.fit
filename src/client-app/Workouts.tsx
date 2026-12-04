import { ArrowLeft, ArrowUpRight, CalendarDays, Dumbbell, ListChecks, Repeat2, Trophy } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { isProgrammeWorkoutId, programmeWorkouts } from "./content";
import { savedRoutineName, workoutLinks } from "./nutrition/model";
import { PageHeader, SectionHeader } from "./shared";

const trackerFeatures = [
  { title: "Training programmes", description: "Choose a goal or build your own split. Start light, add reps before weight, and get optional help choosing your starting load.", icon: CalendarDays, href: "certainfitness://workouts/programmes" },
  { title: "Routines and logging", description: "Start a saved routine or an open workout. See your previous sets right in the logger.", icon: ListChecks },
  { title: "History and records", description: "Review completed workouts and see the personal records you've earned.", icon: Trophy },
  { title: "Swaps and form", description: "Replace a lift during a session and open its exercise guide without leaving the workout.", icon: Repeat2 },
];

export default function Workouts() {
  const [params] = useSearchParams();
  const routineId = params.get("routine");
  const savedName = savedRoutineName(params.get("name"));
  const predefined = isProgrammeWorkoutId(routineId) ? programmeWorkouts[routineId] : undefined;

  if (predefined || savedName) {
    const links = workoutLinks(isProgrammeWorkoutId(routineId) ? routineId : undefined, savedName);
    return (
      <>
        <PageHeader label="Workout details" title={predefined?.title ?? savedName} description={predefined?.focus ?? "Saved routine in Certain for iOS."} />
        <section className="ca-card ca-panel ca-routine-detail">
          <SectionHeader title={predefined?.routine ?? "Open in Certain"} />
          <p>Open the full exercise list and start the workout in the Certain iOS app.</p>
          <a className="ca-button" href={links?.native}>
            Open workout in Certain <ArrowUpRight aria-hidden="true" size={17} />
          </a>
        </section>
        <Link className="ca-text-link ca-section" to="/app/programme?view=plan">
          <ArrowLeft aria-hidden="true" size={16} /> Back to this week
        </Link>
      </>
    );
  }

  return (
    <>
      <PageHeader label="Certain training" title="Workouts" description="Train and log your sets in Certain's own workout tracker." />
      {(routineId !== null || params.has("name")) && <p className="ca-section-note" role="status">That workout isn’t available in the programme.</p>}
      <section className="ca-hero ca-workout-hero">
        <div className="ca-hero-content">
          <span className="ca-tag"><Dumbbell aria-hidden="true" size={15} /> Certain for iOS</span>
          <h2>Open your workout tracker</h2>
          <p>Your saved routines, previous sets, and records stay in the Certain iOS app.</p>
        </div>
        <div className="ca-handoff">
          <a className="ca-button" href="certainfitness://workouts">
            Open Certain Workouts <ArrowUpRight aria-hidden="true" size={17} />
          </a>
          <p>Requires the installed Certain iOS app. The web preview doesn't log workouts.</p>
        </div>
      </section>

      <section className="ca-section">
        <SectionHeader title="In the tracker" />
        <div className="ca-summary-grid">
          {trackerFeatures.map(({ title, description, icon: Icon, href }) => (
            <article className="ca-card ca-panel ca-workout-feature" key={title}>
              <span className="ca-icon"><Icon aria-hidden="true" size={20} /></span>
              <h3>{title}</h3>
              <p>{description}</p>
              {href && <a className="ca-text-link" href={href}>Open Programmes in Certain <ArrowUpRight aria-hidden="true" size={15} /></a>}
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
