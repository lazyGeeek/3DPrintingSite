import createMiddleware from "next-intl/middleware";

import { routing } from "@/i18n/routing";

// Redirects URLs without a language, such as /prints, to /uk/prints or
// /en/prints based on the visitor's last choice or browser language.
export default createMiddleware(routing);

export const config = {
  // Everything except Next.js and Vercel internals and files like favicon.ico.
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
