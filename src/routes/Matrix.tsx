import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { characters } from '../lib/data'
import { FILMS } from '../data/films'

export default function Matrix() {
  const [onlyRecurring, setOnlyRecurring] = useState(true)

  const rows = useMemo(() => {
    const list = onlyRecurring
      ? characters.filter((c) => c.films.length >= 2)
      : characters
    return [...list].sort(
      (a, b) => b.films.length - a.films.length || a.name.ru.localeCompare(b.name.ru, 'ru'),
    )
  }, [onlyRecurring])

  return (
    <div>
      <h1>Матрица «кто в каком фильме»</h1>
      <p className="subtitle">
        Классический материал для квизов: в каких фильмах появляется персонаж.
      </p>

      <div className="chips" style={{ marginBottom: '1rem' }}>
        <button
          className={onlyRecurring ? 'chip active' : 'chip'}
          onClick={() => setOnlyRecurring(true)}
        >
          Только повторяющиеся (≥2 фильмов)
        </button>
        <button
          className={!onlyRecurring ? 'chip active' : 'chip'}
          onClick={() => setOnlyRecurring(false)}
        >
          Все ({characters.length})
        </button>
      </div>

      <div className="matrix-wrap">
        <table className="matrix">
          <thead>
            <tr>
              <th className="name">Персонаж</th>
              {FILMS.map((f) => (
                <th key={f.id} title={f.title.ru}>
                  <span style={{ color: f.color }}>{f.short}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.id}>
                <td className="name">
                  <Link to={`/characters/${c.id}`}>{c.name.ru}</Link>
                </td>
                {FILMS.map((f) => (
                  <td key={f.id}>
                    {c.films.includes(f.id) ? <span className="check">✓</span> : ''}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
