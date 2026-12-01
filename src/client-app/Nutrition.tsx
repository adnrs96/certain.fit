import { useId, useRef, useState, type FormEvent } from "react";
import { Footprints, PencilLine, Target, Utensils } from "lucide-react";
import { formatNumber, nutritionMetrics, type NutritionTotals } from "./content";
import { PageHeader, SectionHeader } from "./shared";

const metricIcons = { calories: Target, protein: Utensils, steps: Footprints };

type Props = { totals: NutritionTotals; onSave: (totals: NutritionTotals) => void };

function TotalsForm({ id, totals, onSave, onCancel }: Props & { id: string; onCancel: () => void }) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    onSave({
      calories: Number(values.get("calories")),
      protein: Number(values.get("protein")),
      steps: Number(values.get("steps")),
    });
  }

  return (
    <form className="ca-card ca-panel ca-section" id={id} onSubmit={submit}>
      <SectionHeader title="Edit today's totals" />
      <div className="ca-nutrition-inputs">
        {nutritionMetrics.map(({ id, name, unit }) => (
          <label className="ca-field" key={id}>
            {name} {unit !== name.toLowerCase() && `(${unit})`}
            <input type="number" name={id} defaultValue={totals[id]} min={0} max={99999} step={1} required inputMode="numeric" />
          </label>
        ))}
      </div>
      <div className="ca-form-actions">
        <button className="ca-button" type="submit">Update preview</button>
        <button className="ca-text-link" type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

export default function Nutrition({ totals, onSave }: Props) {
  const [editing, setEditing] = useState(false);
  const [updated, setUpdated] = useState(false);
  const editorId = useId();
  const editorButton = useRef<HTMLButtonElement>(null);

  function closeEditor() {
    setEditing(false);
    editorButton.current?.focus();
  }

  return (
    <>
      <PageHeader label="Daily targets" title="Nutrition" description="See how today's calories, protein and steps compare with your coach's targets." />
      <section className="ca-hero ca-nutrition-hero">
        <div className="ca-hero-content">
          <span className="ca-tag"><Target aria-hidden="true" size={15} /> Example targets</span>
          <h2>Today's plan</h2>
          <p>In the client app, these targets would be set with your coach. The values below are examples.</p>
        </div>
        <button className="ca-button ca-button-secondary" ref={editorButton} type="button" onClick={() => {
          setUpdated(false);
          setEditing((current) => !current);
        }} aria-expanded={editing} aria-controls={editing ? editorId : undefined}>
          <PencilLine aria-hidden="true" size={17} /> {editing ? "Hide editor" : "Edit today's totals"}
        </button>
      </section>
      {editing && <TotalsForm id={editorId} totals={totals} onCancel={closeEditor} onSave={(next) => {
        onSave(next);
        setUpdated(true);
        closeEditor();
      }} />}
      <p className="sr-only" role="status">{updated ? "Today's preview totals updated." : ""}</p>
      <section className="ca-section">
        <SectionHeader title="Today's totals" note={<span className="ca-muted">Manual preview</span>} />
        <div className="ca-summary-grid">
          {nutritionMetrics.map(({ id, name, unit, target }) => {
            const Icon = metricIcons[id];
            const remaining = target - totals[id];
            return (
              <article className="ca-card ca-nutrition-metric" key={id}>
                <span className="ca-icon"><Icon aria-hidden="true" size={20} /></span>
                <h3>{name}</h3>
                <p className="ca-metric-reading">
                  <strong>{formatNumber(totals[id])}</strong> <span>/ {formatNumber(target)} {unit}</span>
                </p>
                <progress value={Math.min(totals[id], target)} max={target} aria-label={`${name} towards daily target`} />
                <p className="ca-muted">
                  {remaining === 0 ? "Target reached" : `${formatNumber(Math.abs(remaining))} ${unit} ${remaining > 0 ? "remaining" : "above target"}`}
                </p>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
