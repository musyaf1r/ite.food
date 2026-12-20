import type { ReactNode } from "react";

export default function ResultsDashboard({ children }: { children: ReactNode }) {
  return <main className="dashboard-page">{children}</main>;
}
