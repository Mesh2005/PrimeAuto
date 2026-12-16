export const MOTION_KEY = "motion";

/** Runs before first paint, from the layout: the visitor's own choice, else their system setting. */
export const MOTION_SCRIPT = `try{var m=localStorage.getItem("${MOTION_KEY}")}catch(e){}document.documentElement.dataset.motion=m||(matchMedia("(prefers-reduced-motion: reduce)").matches?"reduced":"full")`;
