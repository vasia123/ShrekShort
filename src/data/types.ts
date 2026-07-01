// Единые типы данных. Все виджеты (карточки, граф, квизы, матрица) читают
// один и тот же набор данных — персонаж является единственным источником истины.

export type FilmId =
  | 'shrek1'
  | 'shrek2'
  | 'shrek3'
  | 'shrek4'
  | 'puss1'
  | 'puss2'

export type Role = 'protagonist' | 'ally' | 'villain' | 'minor' | 'cameo'

export type RelationType =
  | 'family'
  | 'romance'
  | 'friend'
  | 'ally'
  | 'enemy'
  | 'rival'

export interface LocalizedName {
  ru: string
  en: string
}

export interface ImageSource {
  url: string
  license: string
  credit: string
}

export interface Character {
  id: string
  name: LocalizedName
  aliases: string[]
  image: string | null
  imageSource: ImageSource | null
  species: string
  role: Role
  faction: string
  films: FilmId[]
  facts: string[]
  quotes: string[]
  wiki: string
}

export interface Relationship {
  source: string
  target: string
  type: RelationType
  label: string
  films: FilmId[]
}

export interface Scene {
  id: string
  title: string
  location: string
  film: FilmId
  characters: string[]
  description: string
}

export interface Film {
  id: FilmId
  title: LocalizedName
  year: number
  color: string
  short: string
}
