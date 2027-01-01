import type { Dictionary, Locale } from '@/app/[lang]/dictionaries'

export interface LoginFormProps {
  dict: Dictionary
  lang: Locale
  /** Page to go back to after signing in, already checked with safeReturnPath. */
  returnTo?: string | null
}

export interface SignupFormProps {
  dict: Dictionary
  lang: Locale
}

