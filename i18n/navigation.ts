import { createNavigation } from "next-intl/navigation";

import { routing } from "@/i18n/routing";

// Use these instead of next/link and next/navigation to keep the language.
export const { Link, usePathname } = createNavigation(routing);
