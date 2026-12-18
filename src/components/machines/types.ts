import type { ReactNode } from "react";

/** A machine or vehicle card: its name, what it is for, and its drawing. */
export type Machine = { name: string; use: string; art: () => ReactNode };
