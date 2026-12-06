import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowDown, Check, Dumbbell, Music2, Utensils } from "lucide-react";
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
  arrival: number;
};

const moods = [
  { id: "disco", label: "Disco", mix: "Disco nights", accent: "#75f3ea", photo: discoPhoto, photoPosition: "75% center", glow: "#378fad55", view: "workout", arrival: 0.12 },
  { id: "metal", label: "Metal", mix: "Heavy rotation", accent: "#ff8068", photo: metalPhoto, photoPosition: "center 65%", glow: "#df413555", view: "nutrition", arrival: 0.4 },
  { id: "hindi", label: "Hindi", mix: "Hindi favourites", accent: "#ffd18b", photo: hindiPhoto, photoPosition: "45% center", glow: "#efad5555", view: "workout", arrival: 0.66 },
] satisfies Mood[];

type Palette = CSSProperties & {
  "--mood-accent": string;
  "--mood-glow": string;
};

type ArtworkStyle = Palette & {
  "--art-x": string;
  "--art-opacity": string;
};

type PhotoStyle = CSSProperties & { "--photo-reveal": string };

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
  const [moodIndex, setMoodIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const stageRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const mood = moods[moodIndex];
  const palette: Palette = { "--mood-accent": mood.accent, "--mood-glow": mood.glow };

  useEffect(() => {
    const stage = stageRef.current;
    const sticky = stickyRef.current;
    const preview = previewRef.current;
    if (!stage || !sticky || !preview) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let active = true;

    const update = () => {
      frame = 0;
      const distance = stage.offsetHeight - sticky.offsetHeight;
      const top = Number.parseFloat(getComputedStyle(sticky).top) || 0;
      const progress = media.matches ? 0 : Math.min(1, Math.max(0, (top - stage.getBoundingClientRect().top) / Math.max(1, distance)));
      const entrance = Math.min(1, progress / 0.18);
      const focus = media.matches ? 1 : entrance;
      const easedFocus = focus * focus * (3 - 2 * focus);
      const fit = media.matches ? 1 : Math.min(1.18, (sticky.clientHeight - 48) / preview.offsetHeight, (sticky.clientWidth - 24) / preview.offsetWidth);

      stage.style.setProperty("--music-scale", String(fit * (0.6 + 0.4 * easedFocus)));
      stage.style.setProperty("--music-lift", `${(1 - easedFocus) * 40}px`);
      stage.style.setProperty("--music-tilt", `${(1 - easedFocus) * -5}deg`);
      stage.style.setProperty("--music-focus", String(easedFocus));
      stage.style.setProperty("--music-photo-scale", String(1 + progress * 0.06));
      stage.dataset.progress = progress.toFixed(4);
      stage.dataset.phase = progress < 0.18 ? "enter" : "themes";
      const sourceOffset = Math.min(240, Math.max(80, (sticky.clientWidth / fit - 104) / 2 - 16));
      moods.forEach(option => {
        const travel = Math.min(1, Math.max(0, (progress - option.arrival + 0.14) / 0.26));
        const x = travel < 0.55 ? -sourceOffset * (1 - travel / 0.55) : (travel - 0.55) / 0.45 * 80;
        const opacity = Math.max(0, Math.min(1, travel / 0.18, (1 - travel) / 0.2));
        const reveal = Math.min(1, Math.max(0, (progress - option.arrival + 0.035) / 0.07));
        stage.style.setProperty(`--art-${option.id}-x`, `${x}px`);
        stage.style.setProperty(`--art-${option.id}-opacity`, String(opacity));
        stage.style.setProperty(`--photo-${option.id}-reveal`, String(reveal));
      });
      const nextMood = progress < moods[1].arrival ? 0 : progress < moods[2].arrival ? 1 : 2;
      setMoodIndex(current => current === nextMood ? current : nextMood);
    };
    const schedule = () => {
      if (active && !frame) frame = window.requestAnimationFrame(update);
    };
    const onPreferenceChange = () => {
      setReducedMotion(media.matches);
      schedule();
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(stage);
    observer.observe(sticky);
    observer.observe(preview);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    media.addEventListener("change", onPreferenceChange);
    document.fonts.ready.then(schedule);
    schedule();

    return () => {
      active = false;
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      media.removeEventListener("change", onPreferenceChange);
    };
  }, []);

  return (
    <div ref={stageRef} className="music-mood-stage" style={palette} data-reduced-motion={reducedMotion} data-mood={mood.id} data-view={mood.view}>
      <div ref={stickyRef} className="music-mood-sticky">
        <div ref={previewRef} className="app-music-preview music-mood-demo">
          <div className="music-mood-sequence" aria-label="Scroll-driven music mood sequence">
            {moods.map(option => <span key={option.id} data-active={mood.id === option.id}>{option.label}</span>)}
          </div>
          <div className="music-mood-phone">
            <AppDeviceFrame>
              <div className="music-mood-screen" role="group" aria-label={`${mood.label} ${mood.view} appearance illustration`}>
                <div className="music-mood-backgrounds" aria-hidden="true">
                  {moods.map((option, index) => {
                    const photoStyle: PhotoStyle = { zIndex: index, "--photo-reveal": `var(--photo-${option.id}-reveal, 0)` };
                    return (
                      <div key={option.id} className="music-mood-background" data-active={mood.id === option.id} style={photoStyle}>
                        <img src={option.photo} alt="" style={{ objectPosition: option.photoPosition }} decoding="async" />
                      </div>
                    );
                  })}
                </div>
                <div className="music-mood-status"><span>9:41</span><span aria-hidden="true">5G &#9646;</span></div>
                <div className="music-mood-content" key={mood.id}>
                  <header><span>Certain</span><h3>{mood.view === "workout" ? "Morning workout" : "Nutrition"}</h3></header>
                  {mood.view === "workout" ? <WorkoutExample /> : <NutritionExample />}
                </div>
                <div className="music-mood-glass music-mood-now-playing">
                  <div className="music-mood-cover"><img src={mood.photo} alt="" decoding="async" /></div>
                  <div><strong>{mood.mix}</strong><span>Stock music artwork</span></div>
                  <Music2 size={14} aria-hidden="true" />
                </div>
                <div className="music-mood-nav" aria-hidden="true">
                  <span data-active={mood.view === "workout"}><Dumbbell size={16} />Workouts</span>
                  <span data-active={mood.view === "nutrition"}><Utensils size={16} />Nutrition</span>
                </div>
              </div>
            </AppDeviceFrame>
            <div className="music-artwork-flow" aria-hidden="true">
              {moods.map(option => {
                const artworkStyle: ArtworkStyle = {
                  "--mood-accent": option.accent,
                  "--mood-glow": option.glow,
                  "--art-x": `var(--art-${option.id}-x, -240px)`,
                  "--art-opacity": `var(--art-${option.id}-opacity, 0)`,
                };
                return (
                  <div key={option.id} className="music-artwork-card" data-artwork={option.id} style={artworkStyle}>
                    <span className="music-artwork-label"><Music2 size={12} />Now playing</span>
                    <img src={option.photo} alt="" decoding="async" />
                    <strong>{option.mix}</strong>
                    <span className="music-artwork-trail" />
                  </div>
                );
              })}
            </div>
          </div>
          <div className="music-mood-footer">
            <p className="music-mood-caption">Music artwork &rarr; app colours<br />{reducedMotion ? "Appearance preview" : "Scroll to explore"} &middot; {mood.label}</p>
            {!reducedMotion && <ArrowDown size={14} aria-hidden="true" />}
          </div>
        </div>
      </div>
    </div>
  );
}
