// lib/framework.ts
// Imports framework.json directly. The bundler inlines it at build time, so
// there is no runtime filesystem read — works on Vercel with zero config.
// A module import is evaluated once, so this is also the single shared instance.

import framework from "../framework.json";
import type { Framework } from "./types";

export function getFramework(): Framework {
  // JSON imports infer narrow literal types; cast through unknown so the
  // shape matches the Framework interface without TS friction at build time.
  return framework as unknown as Framework;
}
