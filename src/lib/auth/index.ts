// Deliberately does NOT re-export `./server`: that module pulls in better-auth
// and the Prisma adapter, which must never reach a client bundle. Import
// `@/lib/auth/server` explicitly from server code that needs the instance.
//
// There is one authority per question here: `./session` reads the session and
// owns the page-level redirect, `./scope` answers "who is calling and what may
// they reach" for route handlers, and `./car-permissions` owns the one row-level
// rule. The old `auth-middleware.ts` held a second, throwing copy of the same
// guards; it was unused and is gone, so a 401 cannot mean two different things.
export * from "./car-permissions";
export * from "./scope";
export * from "./session";
