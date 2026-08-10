// Упрощённое интервальное повторение (SM-2-lite) для флеш-карточек.
// Храним по каждому персонажу: интервал (в «сессиях»), сколько раз подряд знал,
// и когда карточка снова «созреет».
import { load, save } from './storage'

export interface SrsCard {
  id: string
  streak: number // сколько раз подряд ответили «знаю»
  due: number // индекс сессии, когда карточка снова появится
  seen: number
}

export interface SrsState {
  session: number
  cards: Record<string, SrsCard>
}

const KEY = 'srs'

export function loadSrs(): SrsState {
  return load<SrsState>(KEY, { session: 0, cards: {} })
}

export function saveSrs(state: SrsState): void {
  save(KEY, state)
}

// Интервалы в «сессиях»: чем длиннее серия, тем реже показываем.
const INTERVALS = [0, 1, 2, 4, 8, 16]

export function grade(state: SrsState, id: string, known: boolean): SrsState {
  const card = state.cards[id] ?? { id, streak: 0, due: state.session, seen: 0 }
  const streak = known ? Math.min(card.streak + 1, INTERVALS.length - 1) : 0
  const interval = INTERVALS[streak]
  const next: SrsCard = {
    id,
    streak,
    due: state.session + Math.max(interval, known ? 1 : 0),
    seen: card.seen + 1,
  }
  return { ...state, cards: { ...state.cards, [id]: next } }
}

// Персонажи к повторению в текущей сессии: сперва «созревшие» и новые.
export function dueIds(state: SrsState, allIds: string[]): string[] {
  const due = allIds.filter((id) => {
    const c = state.cards[id]
    return !c || c.due <= state.session
  })
  // новые (ни разу не виденные) в конец, знакомые — вперёд
  return due.sort((a, b) => (state.cards[a]?.seen ?? 0) - (state.cards[b]?.seen ?? 0) === 0
    ? 0
    : (state.cards[b] ? 1 : 0) - (state.cards[a] ? 1 : 0))
}

export function stats(state: SrsState): { learned: number; seen: number } {
  const cards = Object.values(state.cards)
  return {
    learned: cards.filter((c) => c.streak >= 3).length,
    seen: cards.length,
  }
}
