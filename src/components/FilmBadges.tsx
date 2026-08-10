import { FILM_BY_ID, FILM_ORDER } from '../data/films'
import type { FilmId } from '../data/types'

// Компактные цветные бейджи фильмов, в которых появляется персонаж.
export default function FilmBadges({ films }: { films: FilmId[] }) {
  const ordered = FILM_ORDER.filter((f) => films.includes(f))
  return (
    <span className="badges">
      {ordered.map((f) => {
        const film = FILM_BY_ID[f]
        return (
          <span
            key={f}
            className="badge"
            style={{ background: film.color }}
            title={`${film.title.ru} (${film.year})`}
          >
            {film.short}
          </span>
        )
      })}
    </span>
  )
}
