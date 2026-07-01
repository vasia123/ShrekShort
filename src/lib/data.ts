import charactersRaw from '../data/characters.json'
import relationshipsRaw from '../data/relationships.json'
import scenesRaw from '../data/scenes.json'
import quotesRaw from '../data/quotes.json'
import type { Character, Relationship, Scene, FilmId } from '../data/types'

export const characters = charactersRaw as Character[]
export const relationships = relationshipsRaw as Relationship[]
export const scenes = scenesRaw as Scene[]
export const quotes = quotesRaw as Record<
  string,
  { text: string; character: string; film: FilmId }
>

export const charById = new Map(characters.map((c) => [c.id, c]))

export function getCharacter(id: string): Character | undefined {
  return charById.get(id)
}

// Базовый путь для картинок из public (учитывает Vite base для GitHub Pages).
export function assetUrl(p: string | null): string | null {
  if (!p) return null
  return import.meta.env.BASE_URL + p
}

// Соседи персонажа по графу связей.
export function neighborsOf(id: string): { rel: Relationship; other: Character }[] {
  const out: { rel: Relationship; other: Character }[] = []
  for (const rel of relationships) {
    if (rel.source === id && charById.has(rel.target)) {
      out.push({ rel, other: charById.get(rel.target)! })
    } else if (rel.target === id && charById.has(rel.source)) {
      out.push({ rel, other: charById.get(rel.source)! })
    }
  }
  return out
}

// Персонажи, у которых есть картинка (для квизов «угадай по картинке»).
export const charactersWithImage = characters.filter((c) => c.image)

// Уникальные значения для фильтров.
export function uniqueValues<K extends keyof Character>(key: K): string[] {
  const set = new Set<string>()
  for (const c of characters) {
    const v = c[key]
    if (typeof v === 'string') set.add(v)
  }
  return [...set].sort((a, b) => a.localeCompare(b, 'ru'))
}
