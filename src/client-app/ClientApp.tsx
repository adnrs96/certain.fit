import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Activity, ArrowLeft, ClipboardList, Dumbbell, House, Utensils } from "lucide-react";
import { Link, NavLink, Outlet, Route, Routes, useLocation } from "react-router-dom";
import type { HabitId } from "./content";
import Home from "./Home";
import Nutrition from "./Nutrition";
import Programme, { type PhotoView } from "./Programme";
import Workouts from "./Workouts";
import { PageHeader } from "./shared";
import { useDiary } from "./nutrition/use-diary";
import { isEmbeddedClient, publishNativeTargets } from "./app-host";
import "./client-app.css";
import "./nutrition/nutrition.css";

const navigation = [
  { path: "/app", label: "Home", icon: House },
  { path: "/app/workouts", label: "Workouts", icon: Dumbbell },
  { path: "/app/programme", label: "Programme", icon: ClipboardList },
  { path: "/app/nutrition", label: "Nutrition", icon: Utensils },
];

function ClientLayout({ storageError }: { storageError: string | null }) {
  const { pathname, hash } = useLocation();
  const page = navigation.find(({ path }) => path === pathname.replace(/\/$/, ""));
  const main = useRef<HTMLElement>(null);
  const previousPath = useRef<string>();

  useLayoutEffect(() => {
    document.title = `${page?.label ?? "Page not found"} | CERTAIN Client App`;
    const target = hash && document.getElementById(hash.slice(1));
    if (target) {
      target.scrollIntoView({ block: "start", behavior: "instant" });
      target.focus({ preventScroll: true });
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
      if (previousPath.current && previousPath.current !== pathname) {
        main.current?.focus({ preventScroll: true });
      }
    }
    previousPath.current = pathname;
  }, [hash, page, pathname]);

  return (
    <div className={isEmbeddedClient ? "ca-app ca-app-native" : "ca-app"}>
      <a className="skip-link" href="#client-main">Skip to content</a>
      {!isEmbeddedClient && <><header className="ca-brand-bar">
        <Link className="ca-brand" to="/app" aria-label="Certain client app home">
          <span className="ca-brand-mark"><Activity aria-hidden="true" size={22} /></span>
          <span>
            <strong>CERTAIN</strong>
            <small>CLIENT APP</small>
          </span>
        </Link>
      </header>
      <div className="ca-sidebar">
        <nav className="ca-nav" aria-label="Client app">
          {navigation.map(({ path, label, icon: Icon }) => (
            <NavLink key={path} to={path} end>
              <Icon aria-hidden="true" size={20} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <Link className="ca-exit" to="/"><ArrowLeft aria-hidden="true" size={17} /> Coaching site</Link>
      </div></>}
      <main className="ca-main" id="client-main" ref={main} tabIndex={-1}>
        {!isEmbeddedClient && <div className="ca-topline">
          <span className="ca-preview">On this device</span>
          <Link className="ca-exit ca-mobile-exit" to="/"><ArrowLeft aria-hidden="true" size={15} /> Coaching site</Link>
        </div>}
        {storageError && <p className="ca-form-error" role="alert">{storageError}</p>}
        <Outlet />
      </main>
    </div>
  );
}

export default function ClientApp() {
  const [checked, setChecked] = useState<HabitId[]>(["walk"]);
  const [photos, setPhotos] = useState<Partial<Record<PhotoView, File>>>({});
  const { diary, storageError, change } = useDiary();
  useEffect(() => {
    if (!storageError) publishNativeTargets(diary.targets.calories, diary.targets.protein);
  }, [diary.targets.calories, diary.targets.protein, storageError]);

  function toggleHabit(id: HabitId) {
    setChecked((previous) => previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id]);
  }

  function changePhoto(view: PhotoView, file?: File) {
    setPhotos((previous) => ({ ...previous, [view]: file }));
  }

  return (
    <Routes>
      <Route element={<ClientLayout storageError={storageError} />}>
        <Route index element={<Home targets={diary.targets} />} />
        <Route path="workouts" element={<Workouts />} />
        <Route
          path="programme"
          element={<Programme checked={checked} onToggleHabit={toggleHabit} photos={photos} onChangePhoto={changePhoto} diary={diary} changeDiary={change} />}
        />
        <Route path="nutrition" element={<Nutrition diary={diary} changeDiary={change} />} />
        <Route path="*" element={
          <>
            <PageHeader label="CERTAIN" title="Page not found" description="This page isn't part of the client app." />
            <Link className="ca-button" to="/app">Back to app home</Link>
          </>
        } />
      </Route>
    </Routes>
  );
}
