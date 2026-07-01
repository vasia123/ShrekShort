import { Link } from 'react-router-dom'
import { characters } from '../lib/data'
import { FILMS, FILM_ORDER } from '../data/films'
import type { FilmId } from '../data/types'

// Первое появление = самый ранний фильм из списка персонажа по порядку выхода.
function debutFilm(films: FilmId[]): FilmId | null {
  for (const f of FILM_ORDER) if (films.includes(f)) return f
  return null
}

export default function Timeline() {
  const byFilm: Record<FilmId, typeof characters> = Object.fromEntries(
    FILM_ORDER.map((f) => [f, [] as typeof characters]),
  ) as Record<FilmId, typeof characters>

  for (const c of characters) {
    const d = debutFilm(c.films)
    if (d) byFilm[d].push(c)
  }

  return (
    <div>
      <h1>Хронология</h1>
      <p className="subtitle">
        Когда какой персонаж впервые появляется. Прокручивай вправо по фильмам.
      </p>

      <div className="timeline">
        {FILMS.map((f) => {
          const debuts = byFilm[f.id].sort((a, b) =>
            a.name.ru.localeCompare(b.name.ru, 'ru'),
          )
          return (
            <div key={f.id} className="tl-film">
              <div className="tl-head" style={{ background: f.color }}>
                {f.title.ru}
                <div style={{ fontWeight: 400, fontSize: '0.8rem' }}>{f.year}</div>
              </div>
              <div className="tl-body">
                <p className="tl-new">Дебютируют ({debuts.length}):</p>
                <ul style={{ paddingLeft: '1.1rem', margin: 0 }}>
                  {debuts.slice(0, 40).map((c) => (
                    <li key={c.id}>
                      <Link to={`/characters/${c.id}`}>{c.name.ru}</Link>
                    </li>
                  ))}
                </ul>
                {debuts.length > 40 && (
                  <p className="muted">…и ещё {debuts.length - 40}</p>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
