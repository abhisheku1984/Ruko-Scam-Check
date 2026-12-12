import type { Analysis } from '../lib/analyze'
import type { LangId } from '../data/languages'
import { getLanguage } from '../data/languages'
import { rukoLocale } from './ruko'

export interface ComposeInput {
  analysis: Analysis
  lang: LangId
}

export interface RukoReply {
  /** Short conversational sentence(s), spoken aloud and shown as the chat bubble */
  speech: string
  /** The localised "do this now" list */
  steps: string[]
  verdictLabel: string
  advice: string
}

/**
 * Ruko speaks the user's language, not just the detected script. The
 * verdict sentence and safety advice are localised; the strongest signal
 * categories are named inline so the reply feels attentive.
 */
export function composeReply({ analysis, lang }: ComposeInput): RukoReply {
  const t = rukoLocale(lang)
  const { verdict, score, categories } = analysis

  const verdictLabel = t.verdict[verdict]
  const advice = t.advice[verdict]
  const top = categories.slice(0, 2).map((c) => t.cat[c]).filter(Boolean)

  let reasons = ''
  if (top.length) {
    if (lang === 'en') reasons = ` I noticed: ${top.join(' and ')}.`
    else if (top.length === 1) reasons = ` ${top[0]}.`
    else reasons = ` ${top.join(' + ')}.`
  }

  const headline = t.headline.replace('{verdict}', verdictLabel).replace('{score}', String(score))
  const speech = verdict === 'safe' ? `${headline} ${advice}` : `${headline}${reasons} ${advice}`

  return { speech, steps: t.steps, verdictLabel, advice }
}

/** The opening line Ruko says in a given language. */
export function greetingFor(lang: LangId): string {
  return getLanguage(lang).greeting
}
