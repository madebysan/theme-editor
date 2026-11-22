// The inspector imports its stylesheet for its side effect. Host bundlers (Vite, Next.js)
// declare this themselves; the standalone type check in this repository needs it spelled out.
declare module '*.css'
