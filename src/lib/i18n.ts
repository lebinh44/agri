import { getLocale, getTranslations } from "next-intl/server"

export const DEFAULT_LOCALE = "vi" as const
export type Locale = "vi" | "en"

export { getTranslations, getLocale }
