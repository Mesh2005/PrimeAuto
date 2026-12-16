import { ViewTransition } from "react";

/** A template remounts on every page change, which is what lets pages fade in and out. */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
