import { useEffect, useLayoutEffect, useRef } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import MobileCTA from "@/components/MobileCTA";
import { initializeWebsite } from "@/lib/website";
import { initializeEstimator } from "@/lib/estimator";
import { certainAppPath, legacySectionRoutes } from "@/lib/site-pages";
import "@/App.css";
import "@/components/estimator.css";
import "@/pages/Editorial.css";

const useScrollLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

const SiteLayout = () => {
  const root = useRef<HTMLDivElement>(null);
  const main = useRef<HTMLElement>(null);
  const previousPath = useRef<string>();
  const location = useLocation();
  const navigate = useNavigate();
  const pathname = location.pathname.replace(/\/$/, "") || "/";
  const isHome = location.pathname === "/";
  const isAppShowcase = pathname === certainAppPath;
  const isShowcase = isHome || isAppShowcase;

  useEffect(() => {
    const target = isHome && legacySectionRoutes[location.hash];
    if (target) navigate(target + location.hash, { replace: true });
  }, [isHome, location.hash, navigate]);

  useScrollLayoutEffect(() => {
    const target =
      location.hash && document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView({ block: "start" });
    else window.scrollTo({ top: 0, behavior: "instant" });
    if (previousPath.current && previousPath.current !== location.pathname) {
      main.current?.focus({ preventScroll: true });
    }
    previousPath.current = location.pathname;
  }, [location.pathname, location.hash, location.key]);

  useEffect(() => {
    if (!root.current) return;
    const cleanupWebsite = initializeWebsite(root.current);
    const cleanupEstimator = initializeEstimator(root.current, (summary) => {
      navigate("/start-journey", { state: { timelineEstimate: summary } });
    });
    return () => {
      cleanupWebsite();
      cleanupEstimator();
    };
  }, [location.pathname, navigate]);

  return (
    <div ref={root} className={isAppShowcase
      ? "certain-website showcase-site app-showcase-site"
      : `certain-website editorial-site${isHome ? " showcase-site" : ""}`}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Navigation />
      <main
        ref={main}
        id="main"
        tabIndex={-1}
        className={isShowcase ? undefined : "page-main"}
      >
        <Outlet />
      </main>
      <Footer />
      {!isShowcase && <MobileCTA />}
    </div>
  );
};

export default SiteLayout;
