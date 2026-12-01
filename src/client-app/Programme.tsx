import { useEffect, useState } from "react";
import { Camera, Check, ChevronRight, ClipboardList, Dumbbell, ImagePlus, Moon } from "lucide-react";
import { Link } from "react-router-dom";
import { checkIns, getProgrammeWeek, habits, programme, programmeWorkouts, type HabitId } from "./content";
import { PageHeader, SectionHeader } from "./shared";

const photoViews = ["Front", "Side"] as const;
export type PhotoView = (typeof photoViews)[number];
const photoTypes = ["image/jpeg", "image/png", "image/webp"];

function PhotoSlot({ view, file, onChange }: { view: PhotoView; file?: File; onChange: (file?: File) => void }) {
  const [preview, setPreview] = useState<{ file: File; url: string }>();
  const [error, setError] = useState("");

  useEffect(() => {
    if (!file) {
      setPreview(undefined);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview({ file, url });
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const url = preview?.file === file ? preview?.url : undefined;

  return (
    <div className="ca-photo">
      <div className="ca-photo-frame">
        {url ? (
          <img
            src={url}
            alt={`${view} progress photo preview`}
            onError={() => {
              onChange();
              setError("This image could not be opened.");
            }}
          />
        ) : <><Camera aria-hidden="true" size={24} /><span>{view} view</span></>}
      </div>
      <div className="ca-photo-actions">
        <label className="ca-text-link">
          <ImagePlus aria-hidden="true" size={16} />
          {file ? "Replace" : "Choose"} {view.toLowerCase()} photo
          <input
            className="sr-only"
            type="file"
            accept={photoTypes.join(",")}
            onChange={(event) => {
              const next = event.currentTarget.files?.[0];
              event.currentTarget.value = "";
              if (!next) return;
              if (!photoTypes.includes(next.type) || next.size > 10 * 1024 * 1024) {
                setError("Choose a JPEG, PNG or WebP up to 10 MB.");
                return;
              }
              setError("");
              onChange(next);
            }}
          />
        </label>
        {file && <button className="ca-text-link ca-muted" type="button" onClick={() => {
          setError("");
          onChange();
        }} aria-label={`Remove ${view.toLowerCase()} photo`}>Remove</button>}
      </div>
      {error && <p className="ca-form-error" role="alert">{error}</p>}
    </div>
  );
}

function CheckIns() {
  const first = checkIns[0];
  const last = checkIns[checkIns.length - 1];
  const weights = checkIns.map(({ weight }) => weight);
  const min = Math.min(...weights) - 0.3;
  const max = Math.max(...weights) + 0.3;
  const points = checkIns.map(({ weight }, index) => ({
    x: 16 + index * 328 / (checkIns.length - 1),
    y: 80 - (weight - min) / (max - min) * 64,
  }));
  const line = points.map(({ x, y }) => `${x},${y}`).join(" ");

  return (
    <section className="ca-card ca-panel">
      <SectionHeader title="Physique check-ins" note={<span className="ca-muted">Example trend</span>} />
      <dl className="ca-check-in-totals">
        <div><dt>Body weight</dt><dd>{last.weight} <small>kg</small></dd></div>
        <div><dt>Waist</dt><dd>{last.waist} <small>cm</small></dd></div>
      </dl>
      <figure className="ca-trend">
        <svg viewBox="0 0 360 96" role="img" aria-label={`Example body weight trend: ${first.weight} kg in ${first.week} to ${last.weight} kg in ${last.week}`}>
          <path d="M16 24H344M16 52H344M16 80H344" className="ca-trend-grid" />
          <polygon points={`16,92 ${line} 344,92`} className="ca-trend-fill" />
          <polyline points={line} className="ca-trend-line" />
          {points.map(({ x, y }) => <circle key={x} cx={x} cy={y} r={4} className="ca-trend-dot" />)}
        </svg>
        <figcaption>{checkIns.map(({ week }) => <span key={week}>{week}</span>)}</figcaption>
      </figure>
      <details className="ca-check-in-history">
        <summary>View check-in history</summary>
        <ul>
          {checkIns.map(({ week, weight, waist }) => <li key={week}>{week}: {weight} kg · {waist} cm</li>)}
        </ul>
      </details>
    </section>
  );
}

type Props = {
  checked: HabitId[];
  onToggleHabit: (id: HabitId) => void;
  photos: Partial<Record<PhotoView, File>>;
  onChangePhoto: (view: PhotoView, file?: File) => void;
};

function WeekOverview() {
  const days = getProgrammeWeek();
  return (
    <section className="ca-card ca-panel">
      <SectionHeader title="This week" note={<span className="ca-muted">Example schedule</span>} />
      <ol className="ca-week-days" role="list">
        {days.map(({ date, workout, isToday }) => {
          const Icon = workout ? Dumbbell : Moon;
          const contents = (
            <>
              <time
                dateTime={`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`}
                aria-current={isToday ? "date" : undefined}
              >
                {date.toLocaleDateString("en-GB", { weekday: "short" })}
                <strong>{date.getDate()}</strong>
              </time>
              <Icon aria-hidden="true" size={16} />
              <span>{workout ? programmeWorkouts[workout].title : "Rest day"}</span>
              {workout && <ChevronRight className="ca-day-arrow" aria-hidden="true" size={16} />}
            </>
          );
          return (
            <li key={date.getTime()}>
              {workout
                ? <Link className="ca-day ca-day-workout" to={`/app/workouts?routine=${workout}`}>{contents}</Link>
                : <div className="ca-day">{contents}</div>}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export default function Programme({ checked, onToggleHabit, photos, onChangePhoto }: Props) {
  const [section, setSection] = useState<"Week" | "Habits" | "Body" | "Lifts">("Week");
  return (
    <>
      <PageHeader label={programme.name} title="My programme" description="Your training week and progress." />
      <div id="habits" tabIndex={-1}>
        <div className="ca-segments" role="group" aria-label="Programme view">
          {(["Week", "Habits", "Body", "Lifts"] as const).map((view) => (
            <button type="button" key={view} aria-pressed={section === view} onClick={() => setSection(view)}>{view}</button>
          ))}
        </div>
        {section === "Week" && <WeekOverview />}
        {section === "Habits" && (
          <section className="ca-card ca-panel">
            <SectionHeader title="Today's habits" note={<span className="ca-tag">{checked.length} / {habits.length} checked</span>} />
            <ul className="ca-habits" role="list">
              {habits.map((habit) => (
                <li key={habit.id}>
                  <label className="ca-habit">
                    <input type="checkbox" checked={checked.includes(habit.id)} onChange={() => onToggleHabit(habit.id)} />
                    <span className="ca-check" aria-hidden="true"><Check size={16} strokeWidth={3} /></span>
                    <span><strong>{habit.name}</strong><small>{habit.detail}</small></span>
                  </label>
                </li>
              ))}
            </ul>
          </section>
        )}
        {section === "Body" && (
          <>
            <CheckIns />
            <section className="ca-card ca-panel ca-section">
              <SectionHeader title="Progress photos" />
              <p className="ca-section-note">Photos are previewed in this tab only. They are not uploaded or saved.</p>
              <div className="ca-photo-grid">
                {photoViews.map((view) => <PhotoSlot key={view} view={view} file={photos[view]} onChange={(file) => onChangePhoto(view, file)} />)}
              </div>
            </section>
          </>
        )}
        {section === "Lifts" && (
          <section className="ca-card ca-panel">
            <SectionHeader title="Lifting stats" />
            <p className="ca-section-note">Your personal records and completed sessions live in Certain's iOS app.</p>
            <Link className="ca-button" to="/app/workouts">Open workout tracker</Link>
          </section>
        )}
      </div>
      <section className="ca-hero ca-programme-hero ca-section">
        <div className="ca-hero-content">
          <span className="ca-tag"><ClipboardList aria-hidden="true" size={15} /> Example coach directive</span>
          <h2>{programme.focus}</h2>
          <p>{programme.directive}</p>
        </div>
        <div className="ca-week">
          <p>Programme progress</p>
          <strong>Week {programme.week} <small>of {programme.weeks}</small></strong>
          <progress aria-label="Programme week" value={programme.week} max={programme.weeks} />
        </div>
      </section>
    </>
  );
}
