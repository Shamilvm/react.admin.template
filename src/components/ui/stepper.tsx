import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface StepperStep {
  id: string;
  label: string;
  description?: string;
}

export interface StepperProps {
  steps: StepperStep[];
  activeStep: number;
  className?: string;
}

function Stepper({ steps, activeStep, className }: StepperProps) {
  return (
    <nav aria-label="Progress" className={cn("flex items-start", className)}>
      {steps.map((step, i) => {
        const state = i < activeStep ? "done" : i === activeStep ? "active" : "upcoming";
        return (
          <React.Fragment key={step.id}>
            <div className="flex min-w-0 flex-col items-center gap-1.5">
              <div
                className={cn(
                  "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-all",
                  state === "done" && "bg-primary text-primary-foreground",
                  state === "active" && "border-2 border-primary text-primary",
                  state === "upcoming" && "border-2 border-border text-muted-foreground",
                )}
                aria-current={state === "active" ? "step" : undefined}
              >
                {state === "done" ? <Check className="size-3.5" /> : i + 1}
              </div>
              <div className="text-center">
                <p
                  className={cn(
                    "text-[11px] font-medium sm:text-xs",
                    state === "upcoming" && "text-muted-foreground",
                  )}
                >
                  {step.label}
                </p>
                {step.description && (
                  <p className="hidden text-[10px] text-muted-foreground sm:block">
                    {step.description}
                  </p>
                )}
              </div>
            </div>
            {i < steps.length - 1 && (
              <div
                className={cn(
                  "mx-1 mt-3.5 h-px min-w-3 flex-1 transition-colors sm:mx-2",
                  i < activeStep ? "bg-primary" : "bg-border",
                )}
              />
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}

export { Stepper };
