"use client";

import MaterialIcon from "@/components/MaterialIcon";

export default function ProgressBar({ steps, currentStep, onStepChange }: {
  steps: string[];
  currentStep: number;
  onStepChange: (step: number) => void;
}) {
  return <>
    <div className="progress-heading">
      <div><span>Langkah {currentStep + 1} dari {steps.length}</span><strong>{steps[currentStep]}</strong></div>
      <div className="progress-track" role="progressbar" aria-label="Kemajuan wizard" aria-valuenow={currentStep + 1} aria-valuemin={1} aria-valuemax={steps.length}>
        <span style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }} />
      </div>
    </div>
    <nav className="step-nav" aria-label="Langkah perencana">
      {steps.map((title, index) => <button key={title} type="button" className={index === currentStep ? "current" : index < currentStep ? "completed" : ""} aria-current={index === currentStep ? "step" : undefined} aria-label={`Langkah ${index + 1}: ${title}`} onClick={() => onStepChange(index)}>
        <span>{index < currentStep ? <MaterialIcon name="check" /> : index + 1}</span><small>{title}</small>
      </button>)}
    </nav>
  </>;
}
