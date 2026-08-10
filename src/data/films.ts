import type { Film, FilmId, RelationType, Role } from './types'

// Справочник фильмов — единый источник цветов/названий для бейджей,
// легенды графа и фильтров.
export const FILMS: Film[] = [
  { id: 'shrek1', title: { ru: 'Шрэк', en: 'Shrek' }, year: 2001, color: '#7cb342', short: 'Ш1' },
  { id: 'shrek2', title: { ru: 'Шрэк 2', en: 'Shrek 2' }, year: 2004, color: '#43a047', short: 'Ш2' },
  { id: 'shrek3', title: { ru: 'Шрэк Третий', en: 'Shrek the Third' }, year: 2007, color: '#00897b', short: 'Ш3' },
  { id: 'shrek4', title: { ru: 'Шрэк навсегда', en: 'Shrek Forever After' }, year: 2010, color: '#3949ab', short: 'Ш4' },
  { id: 'puss1', title: { ru: 'Кот в сапогах', en: 'Puss in Boots' }, year: 2011, color: '#fb8c00', short: 'К1' },
  { id: 'puss2', title: { ru: 'Кот в сапогах: Последнее желание', en: 'Puss in Boots: The Last Wish' }, year: 2022, color: '#e53935', short: 'К2' },
]

export const FILM_BY_ID: Record<FilmId, Film> = Object.fromEntries(
  FILMS.map((f) => [f.id, f]),
) as Record<FilmId, Film>

export const FILM_ORDER: FilmId[] = FILMS.map((f) => f.id)

// Типы связей — подписи и цвета рёбер графа.
export const RELATION_META: Record<RelationType, { label: string; color: string }> = {
  family: { label: 'Семья', color: '#8e24aa' },
  romance: { label: 'Романтика', color: '#e91e63' },
  friend: { label: 'Дружба', color: '#43a047' },
  ally: { label: 'Союзники', color: '#1e88e5' },
  enemy: { label: 'Враги', color: '#e53935' },
  rival: { label: 'Соперники', color: '#fb8c00' },
}

export const ROLE_META: Record<Role, { label: string; color: string; weight: number }> = {
  protagonist: { label: 'Главный герой', color: '#2e7d32', weight: 5 },
  ally: { label: 'Союзник', color: '#1565c0', weight: 4 },
  villain: { label: 'Злодей', color: '#c62828', weight: 4 },
  minor: { label: 'Второстепенный', color: '#6d4c41', weight: 2 },
  cameo: { label: 'Камео', color: '#9e9e9e', weight: 1 },
}
