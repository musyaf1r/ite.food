import { forwardRef, type ButtonHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "outline";
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button({ className = "", variant = "default", ...props }, ref) {
    return (
      <button
        ref={ref}
        className={`ui-button ui-button--${variant} ${className}`.trim()}
        {...props}
      />
    );
  },
);
