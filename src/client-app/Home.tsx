import { ArrowUpRight, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { formatNumber, nutritionMetrics, programme } from "./content";
import type { Diary } from "./nutrition/model";

export default function Home({ targets }: { targets: Diary["targets"] }) {
  return (
    <div className="ca-home">
      <header className="ca-home-header">
        <h1><span>Welcome back,</span>{" "}Akshat</h1>
      </header>

      <section className="ca-card ca-home-targets">
        <h2>
          <Link className="ca-home-link" to="/app/nutrition" aria-label="Daily targets, open Nutrition">
            Daily targets <ArrowUpRight aria-hidden="true" size={16} />
          </Link>
        </h2>
        <dl className="ca-target-grid">
          {nutritionMetrics.map(({ id, name, unit, target }) => {
            const goal = id === "steps" ? target : targets[id];
            return <div key={id} className="ca-target-tile">
              <dt>{name}</dt>
              <dd aria-label={`${formatNumber(goal)} ${unit}`}>{formatNumber(goal)}</dd>
            </div>;
          })}
        </dl>
      </section>

      <Link className="ca-card ca-home-link ca-programme-shortcut" to="/app/programme">
        <strong>Your programme</strong>
        <span>Week {programme.week} / {programme.weeks}</span>
        <ChevronRight aria-hidden="true" size={16} />
      </Link>
    </div>
  );
}
