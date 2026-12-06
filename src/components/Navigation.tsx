import { Link, NavLink } from "react-router-dom";
import { sitePages } from "@/lib/site-pages";
import ConversationLink from "@/components/ConversationLink";
import { ChevronDown } from "lucide-react";

const navigationPages = sitePages.filter((page) => page.inHeader !== false);

const Navigation = () => (
  <header className="site-header" id="site-header">
    <div className="site-announcement">
      Our Remote Coaching positions are filling up fast.
    </div>
    <div className="container header-inner">
      <Link className="brand" to="/" aria-label="CERTAIN Fitness, home">
        <span className="brand-script">Certain</span>
        <span className="brand-sub">FITNESS</span>
      </Link>
      <nav className="main-nav" aria-label="Main">
        <ul>
          <li><NavLink to="/certain-app" className={({ isActive }) => isActive ? "is-current" : undefined}>Certain App</NavLink></li>
          <li>
            <details className="nav-programmes"
              onBlur={(event) => {
                if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
              }}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  event.currentTarget.open = false;
                  event.currentTarget.querySelector("summary")?.focus();
                }
              }}
            >
              <summary>Our programmes <ChevronDown aria-hidden="true" size={13} /></summary>
              <div className="nav-programme-menu" onClick={(event) => {
                if (event.target instanceof Element && event.target.closest("a")) event.currentTarget.closest("details")?.removeAttribute("open");
              }}>
                <Link to="/#certain-nutrition">Certain Nutrition</Link>
                <Link to="/#certain-transform">Certain Transform</Link>
                <Link to="/programme">How coaching works</Link>
                <Link to="/timeline">How long will it take me?</Link>
              </div>
            </details>
          </li>
          <li><NavLink to="/coach" className={({ isActive }) => isActive ? "is-current" : undefined}>Our story</NavLink></li>
          <li><NavLink to="/journal" className={({ isActive }) => isActive ? "is-current" : undefined}>Journal</NavLink></li>
        </ul>
      </nav>
      <NavLink className="header-help" to="/faq">FAQs</NavLink>
      <ConversationLink className="header-cta" />
      <button
        className="menu-toggle"
        type="button"
        aria-expanded="false"
        aria-controls="mobile-menu"
        aria-label="Open menu"
      >
        <span></span>
        <span></span>
      </button>
    </div>
    <nav className="mobile-menu" id="mobile-menu" aria-label="Mobile" hidden>
      <Link to="/#programme-introduction">Programmes</Link>
      {navigationPages.map((page) => (
        <NavLink key={page.path} to={page.path}>
          {page.label}
        </NavLink>
      ))}
      <NavLink to="/journal">Journal</NavLink>
      <ConversationLink className="btn-ocean-lg" />
    </nav>
  </header>
);

export default Navigation;
