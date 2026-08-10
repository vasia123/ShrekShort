// Генераторы вопросов для квизов. Строятся полностью из данных.
import {
  characters,
  charactersWithImage,
  charById,
  quotes,
  relationships,
  assetUrl,
} from './data'
import { FILM_BY_ID, FILM_ORDER } from '../data/films'
import type { Character, FilmId } from '../data/types'

export type QuizMode = 'image' | 'quote' | 'film' | 'relation' | 'mixed'

export interface Question {
  mode: Exclude<QuizMode, 'mixed'>
  prompt: string
  image: string | null
  options: string[]
  correct: number
  explain: string
}

export const MODE_LABELS: Record<QuizMode, string> = {
  mixed: 'Всё вперемешку',
  image: 'Угадай по картинке',
  quote: 'Кто сказал фразу',
  film: 'В каком фильме',
  relation: 'Кто с кем связан',
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function sampleDistinct<T>(arr: T[], n: number, exclude: Set<T>): T[] {
  const pool = shuffle(arr.filter((x) => !exclude.has(x)))
  return pool.slice(0, n)
}

// Собираем вопрос с 4 вариантами по «имени персонажа».
function makeNameOptions(correctId: string): { options: string[]; correct: number; ids: string[] } {
  const distractors = sampleDistinct(
    characters.map((c) => c.id),
    3,
    new Set([correctId]),
  )
  const ids = shuffle([correctId, ...distractors])
  return {
    options: ids.map((id) => charById.get(id)!.name.ru),
    correct: ids.indexOf(correctId),
    ids,
  }
}

function imageQuestion(): Question {
  const c = pick(charactersWithImage)
  const { options, correct } = makeNameOptions(c.id)
  return {
    mode: 'image',
    prompt: 'Кто это?',
    image: assetUrl(c.image),
    options,
    correct,
    explain: `Это ${c.name.ru} (${c.name.en}).`,
  }
}

function quoteQuestion(): Question | null {
  const ids = Object.keys(quotes)
  if (ids.length === 0) return null
  const q = quotes[pick(ids)]
  const speaker = charById.get(q.character)
  if (!speaker) return null
  const { options, correct } = makeNameOptions(speaker.id)
  return {
    mode: 'quote',
    prompt: `Кто это сказал?\n«${q.text}»`,
    image: null,
    options,
    correct,
    explain: `Фраза из фильма «${FILM_BY_ID[q.film].title.ru}», говорит ${speaker.name.ru}.`,
  }
}

function filmQuestion(): Question | null {
  // персонажи, что появлялись НЕ во всех фильмах — иначе нет дистракторов
  const candidates = characters.filter(
    (c) => c.films.length >= 1 && c.films.length < FILM_ORDER.length,
  )
  if (candidates.length === 0) return null
  const c = pick(candidates)
  const inFilm = pick(c.films)
  const notIn: FilmId[] = FILM_ORDER.filter((f) => !c.films.includes(f))
  const distractors = shuffle(notIn).slice(0, 3)
  const opts = shuffle<FilmId>([inFilm, ...distractors])
  return {
    mode: 'film',
    prompt: `В каком из этих фильмов появлялся персонаж «${c.name.ru}»?`,
    image: assetUrl(c.image),
    options: opts.map((f) => FILM_BY_ID[f].title.ru),
    correct: opts.indexOf(inFilm),
    explain: `${c.name.ru} появляется в: ${c.films.map((f) => FILM_BY_ID[f].title.ru).join(', ')}.`,
  }
}

function relationQuestion(): Question | null {
  if (relationships.length === 0) return null
  const rel = pick(relationships)
  const src = charById.get(rel.source)
  const trg = charById.get(rel.target)
  if (!src || !trg) return null

  // соседи источника — исключаем из дистракторов
  const neighborIds = new Set<string>([src.id])
  relationships.forEach((r) => {
    if (r.source === src.id) neighborIds.add(r.target)
    if (r.target === src.id) neighborIds.add(r.source)
  })
  const distractors = sampleDistinct(
    characters.map((c) => c.id),
    3,
    neighborIds,
  )
  const ids = shuffle([trg.id, ...distractors])
  return {
    mode: 'relation',
    prompt: `С кем из этих персонажей связан «${src.name.ru}»?`,
    image: assetUrl(src.image),
    options: ids.map((id) => charById.get(id)!.name.ru),
    correct: ids.indexOf(trg.id),
    explain: `${src.name.ru} и ${trg.name.ru}: ${rel.label}.`,
  }
}

export function nextQuestion(mode: QuizMode): Question {
  const generators: Record<Exclude<QuizMode, 'mixed'>, () => Question | null> = {
    image: imageQuestion,
    quote: quoteQuestion,
    film: filmQuestion,
    relation: relationQuestion,
  }
  if (mode !== 'mixed') {
    return generators[mode]() ?? imageQuestion()
  }
  const modes: Exclude<QuizMode, 'mixed'>[] = ['image', 'quote', 'film', 'relation']
  for (let i = 0; i < 8; i++) {
    const q = generators[pick(modes)]()
    if (q) return q
  }
  return imageQuestion()
}

export type { Character }
