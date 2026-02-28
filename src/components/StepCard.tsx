import type { ReactNode } from "react";

export function StepCard({
  number,
  title,
  description,
  active,
  completed,
  onClick,
  children,
}: {
  number: number;
  title: string;
  description: string;
  active: boolean;
  completed: boolean;
  onClick: () => void;
  children?: ReactNode;
}) {
  return (
    <div
      className={`step-card ${active ? "active" : ""} ${completed ? "completed" : ""}`}
      onClick={onClick}
    >
      <div className="step-header">
        <div className={`step-number ${completed ? "done" : ""}`}>
          {completed ? "\u2713" : number}
        </div>
        <div className="step-info">
          <h3>{title}</h3>
          <p>{description}</p>
        </div>
      </div>
      {active && <div className="step-content">{children}</div>}
    </div>
  );
}
