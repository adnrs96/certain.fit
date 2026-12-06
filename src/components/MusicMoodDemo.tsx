import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Check, Dumbbell, Music2, Pause, Play, Utensils } from "lucide-react";
import AppDeviceFrame from "@/components/AppDeviceFrame";
import discoPhoto from "@/assets/music-moods/disco.webp";
import metalPhoto from "@/assets/music-moods/metal.webp";
import hindiPhoto from "@/assets/music-moods/hindi.webp";
import "./MusicMoodDemo.css";

type View = "workout" | "nutrition";
type Mood = {
  id: string;
  label: string;
  mix: string;
  accent: string;
  photo: string;
  photoPosition: string;
  glow: string;
  view: View;
};

const moods = [
  { id: "disco", label: "Disco", mix: "Disco nights", accent: "#75f3ea", photo: discoPhoto, photoPosition: "75% center", glow: "#378fad55", view: "workout" },
  { id: "metal", label: "Metal", mix: "Heavy rotation", accent: "#ff8068", photo: metalPhoto, photoPosition: "center 65%", glow: "#df413555", view: "nutrition" },
  { id: "hindi", label: "Hindi", mix: "Hindi favourites", accent: "#ffd18b", photo: hindiPhoto, photoPosition: "45% center", glow: "#efad5555", view: "workout" },
] satisfies Mood[];

type Palette = CSSProperties & {
  "--mood-accent": string;
  "--mood-glow": string;
};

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

  return (
    <div ref={demoRef} className="app-music-preview music-mood-demo" style={palette} data-mood={mood.id} data-view={demo.view} data-playing={running}>
      <div className="music-mood-sequence" aria-label="Automatic music mood sequence">
        {moods.map(option => <span key={option.id} data-active={mood.id === option.id}>{option.label}</span>)}
      </div>
      <div className="music-mood-phone">
        <AppDeviceFrame>
          <div className="music-mood-screen" role="group" aria-label={`${mood.label} ${demo.view} appearance illustration`}>
            <div className="music-mood-backgrounds" aria-hidden="true">
              {moods.map(option => (
                <div key={option.id} className="music-mood-background" data-active={mood.id === option.id}>
                  <img src={option.photo} alt="" style={{ objectPosition: option.photoPosition }} decoding="async" />
                </div>
              ))}
            </div>
            <div className="music-mood-status"><span>9:41</span><span aria-hidden="true">5G &#9646;</span></div>
            <div className="music-mood-content" key={`${mood.id}-${demo.view}`}>
              <header><span>Certain</span><h3>{demo.view === "workout" ? "Morning workout" : "Nutrition"}</h3></header>
              {demo.view === "workout" ? <WorkoutExample /> : <NutritionExample />}
            </div>
            <div className="music-mood-glass music-mood-now-playing">
              <div className="music-mood-cover"><img src={mood.photo} alt="" decoding="async" /></div>
              <div><strong>{mood.mix}</strong><span>Stock music artwork</span></div>
              <Music2 size={14} aria-hidden="true" />
            </div>
            <div className="music-mood-nav" aria-hidden="true">
              <span data-active={demo.view === "workout"}><Dumbbell size={16} />Workouts</span>
              <span data-active={demo.view === "nutrition"}><Utensils size={16} />Nutrition</span>
            </div>
          </div>
        </AppDeviceFrame>
      </div>
      <div className="music-mood-footer">
        <p className="music-mood-caption">{playing ? "Autoplay" : "Paused"} &middot; {mood.label} &middot; {demo.view === "workout" ? "Workouts" : "Nutrition"}</p>
        <button className="music-mood-play" type="button" aria-label={playing ? "Pause mood animation" : "Play mood animation"} onClick={() => setPlaying(current => !current)}>
          {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
        </button>
      </div>
    </div>
  );
}
