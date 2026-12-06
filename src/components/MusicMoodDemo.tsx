import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Check, Dumbbell, Music2, Pause, Play, Utensils } from "lucide-react";
import AppDeviceFrame from "@/components/AppDeviceFrame";
import "./MusicMoodDemo.css";

type View = "workout" | "nutrition";
type Mood = {
  id: string;
  label: string;
  mix: string;
  accent: string;
  background: string;
  glow: string;
  view: View;
};

const moods = [
  { id: "disco", label: "Disco", mix: "Disco nights", accent: "#75f3ea", background: "linear-gradient(150deg, #350d69, #7d226d 55%, #0b2442)", glow: "#8b45e955", view: "workout" },
  { id: "metal", label: "Metal", mix: "Heavy rotation", accent: "#ff8068", background: "linear-gradient(155deg, #151318, #512126 55%, #090a10)", glow: "#df413555", view: "nutrition" },
  { id: "hindi", label: "Hindi", mix: "Hindi favourites", accent: "#ffd18b", background: "linear-gradient(150deg, #78264a, #a94b35 55%, #352143)", glow: "#efad5555", view: "workout" },
] satisfies Mood[];

type Palette = CSSProperties & {
  "--mood-accent": string;
  "--mood-glow": string;
};

function MoodArtwork({ mood }: { mood: Mood }) {
  return (
    <svg className={`music-mood-art music-mood-art-${mood.id}`} viewBox="0 0 240 400" fill="none" aria-hidden="true">
      {mood.id === "disco" ? (
        <>
          <circle cx="120" cy="170" r="91" fill="#752eba" opacity=".5" />
          <g className="music-mood-orbit" stroke="#aefbf0" strokeWidth="1.5">
            <circle cx="120" cy="170" r="76" />
            <ellipse cx="120" cy="170" rx="48" ry="76" />
            <ellipse cx="120" cy="170" rx="20" ry="76" />
            <ellipse cx="120" cy="170" rx="76" ry="48" />
            <ellipse cx="120" cy="170" rx="76" ry="20" />
            <path d="M44 170h152M120 94v152" />
          </g>
          <path d="m32 68 5 12 12 5-12 5-5 12-5-12-12-5 12-5Zm168 203 4 10 10 4-10 4-4 10-4-10-10-4 10-4Z" fill="#e6bafa" />
        </>
      ) : mood.id === "metal" ? (
        <>
          <path d="m14 258 58-166 30 86 40-132 84 274-83-122-24 153-40-115Z" fill="#7a2530" opacity=".8" />
          <path d="m28 325 47-185 31 87 37-148 58 191" stroke="#ff8068" strokeWidth="3" />
          <path d="M35 368 179 42M66 387 209 61" stroke="#c45351" opacity=".5" />
        </>
      ) : (
        <g className="music-mood-orbit" stroke="#ffcf80">
          <circle cx="120" cy="190" r="85" strokeWidth="1.5" opacity=".8" />
          <circle cx="120" cy="190" r="57" opacity=".7" />
          <circle cx="120" cy="190" r="23" fill="#ef9752" opacity=".6" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map(angle => (
            <ellipse key={angle} cx="120" cy="143" rx="18" ry="43" transform={`rotate(${angle} 120 190)`} opacity=".75" />
          ))}
        </g>
      )}
    </svg>
  );
}

function WorkoutExample() {
  return (
    <>
      <div className="music-mood-glass music-mood-timer">
        <span>Workout time</span>
        <strong>00:18</strong>
        <span>Rest timer ready</span>
      </div>
      <div className="music-mood-glass music-mood-sets">
        <h4>Bench Press (Dumbbell)</h4>
        <table aria-label="Example workout sets">
          <thead><tr><th>Set</th><th>kg</th><th>Reps</th><th>Done</th></tr></thead>
          <tbody>
            {[1, 2, 3].map(set => (
              <tr key={set}><td>{set}</td><td>22</td><td>{set === 3 ? 8 : 10}</td><td>{set < 3 ? <Check size={12} aria-label="Completed" /> : "-"}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function NutritionExample() {
  return (
    <>
      <div className="music-mood-glass music-mood-energy">
        <span>Daily energy</span><strong>1,111 kcal</strong><span>989 kcal left</span>
        <dl><div><dt>Protein</dt><dd>84 g</dd></div><div><dt>Carbs</dt><dd>140 g</dd></div><div><dt>Fat</dt><dd>23 g</dd></div></dl>
      </div>
      <div className="music-mood-glass music-mood-meals">
        <h4>Food diary</h4>
        <p><span>Breakfast</span><strong>462 kcal</strong></p>
        <span>Oats, milk &amp; banana</span>
        <p><span>Lunch</span><strong>649 kcal</strong></p>
        <span>Rice, dal &amp; curd</span>
      </div>
    </>
  );
}

export default function MusicMoodDemo() {
  const [demo, setDemo] = useState({ moodIndex: 0, view: moods[0].view });
  const [playing, setPlaying] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(() => !document.hidden);
  const demoRef = useRef<HTMLDivElement>(null);
  const mood = moods[demo.moodIndex];
  const running = playing && visible && pageVisible;
  const palette: Palette = { "--mood-accent": mood.accent, "--mood-glow": mood.glow };

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.2 });
    if (demoRef.current) observer.observe(demoRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onPreferenceChange = () => { if (media.matches) setPlaying(false); };
    const onVisibilityChange = () => setPageVisible(!document.hidden);
    media.addEventListener("change", onPreferenceChange);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      media.removeEventListener("change", onPreferenceChange);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  useEffect(() => {
    if (!running) return;
    const interval = window.setInterval(() => {
      setDemo(current => {
        const moodIndex = (current.moodIndex + 1) % moods.length;
        return { moodIndex, view: moods[moodIndex].view };
      });
    }, 5000);
    return () => window.clearInterval(interval);
  }, [running]);

  function chooseMood(moodIndex: number) {
    setPlaying(false);
    setDemo({ moodIndex, view: moods[moodIndex].view });
  }

  function chooseView(view: View) {
    setPlaying(false);
    setDemo(current => ({ ...current, view }));
  }

  return (
    <div ref={demoRef} className="app-music-preview music-mood-demo" style={palette} data-mood={mood.id} data-view={demo.view} data-playing={running}>
      <div className="music-mood-controls">
        <div className="music-mood-options" role="group" aria-label="Choose a music mood">
          {moods.map((option, index) => (
            <button key={option.id} type="button" aria-pressed={demo.moodIndex === index} onClick={() => chooseMood(index)}>{option.label}</button>
          ))}
        </div>
        <button className="music-mood-play" type="button" aria-label={playing ? "Pause mood animation" : "Play mood animation"} onClick={() => setPlaying(current => !current)}>
          {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
        </button>
      </div>
      <div className="music-mood-phone">
        <AppDeviceFrame>
          <div className="music-mood-screen" role="group" aria-label={`${mood.label} ${demo.view} appearance illustration`}>
            <div className="music-mood-backgrounds" aria-hidden="true">
              {moods.map(option => (
                <div key={option.id} className="music-mood-background" data-active={mood.id === option.id} style={{ background: option.background }}>
                  <MoodArtwork mood={option} />
                </div>
              ))}
            </div>
            <div className="music-mood-status"><span>9:41</span><span aria-hidden="true">5G &#9646;</span></div>
            <div className="music-mood-content" key={`${mood.id}-${demo.view}`}>
              <header><span>Certain</span><h3>{demo.view === "workout" ? "Morning workout" : "Nutrition"}</h3></header>
              {demo.view === "workout" ? <WorkoutExample /> : <NutritionExample />}
            </div>
            <div className="music-mood-glass music-mood-now-playing">
              <div className="music-mood-cover" style={{ background: mood.background }}><MoodArtwork mood={mood} /></div>
              <div><strong>{mood.mix}</strong><span>Music mood illustration</span></div>
              <Music2 size={14} aria-hidden="true" />
            </div>
            <nav className="music-mood-nav" aria-label="Example app screens">
              <button type="button" aria-label="Show Workouts demo" aria-pressed={demo.view === "workout"} onClick={() => chooseView("workout")}><Dumbbell size={16} aria-hidden="true" />Workouts</button>
              <button type="button" aria-label="Show Nutrition demo" aria-pressed={demo.view === "nutrition"} onClick={() => chooseView("nutrition")}><Utensils size={16} aria-hidden="true" />Nutrition</button>
            </nav>
          </div>
        </AppDeviceFrame>
      </div>
      <p className="music-mood-caption">{playing ? "Auto preview" : "Selected mood"} &middot; {mood.label} &middot; {demo.view === "workout" ? "Workouts" : "Nutrition"}</p>
    </div>
  );
}
