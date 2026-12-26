import type { ReactNode } from "react";
import type { PlaygroundExperiment } from "@/data/experiments";

export interface ExperimentCardProps {
  experiment: PlaygroundExperiment;
  children: ReactNode;
}

/**
 * Editorial wrapper for an individual creative playground experiment (Phase 8.4 Section 22).
 */
export function ExperimentCard({ experiment, children }: ExperimentCardProps) {
  return (
    <article id={experiment.slug} data-experiment-card={experiment.id} className="pg-card">
      <header className="pg-card-header">
        <div className="pg-card-meta">
          <span className="pg-card-num">{experiment.number}</span>
          <span className="pg-card-cat">{experiment.category}</span>
          <span className="pg-card-badge">Personal Experiment</span>
        </div>

        <h2 className="pg-card-title">{experiment.title}</h2>
        <p className="pg-card-desc">{experiment.description}</p>
      </header>

      {children}

      <footer className="pg-card-footer">
        <ul
          role="list"
          className="pg-tech-list"
          aria-label={`Technologies used in ${experiment.title}`}
        >
          {experiment.technologies.map((tech) => (
            <li key={tech} className="pg-tech-pill">
              {tech}
            </li>
          ))}
        </ul>
        <p className="pg-a11y-note">{experiment.accessibilityNotes}</p>
      </footer>
    </article>
  );
}
