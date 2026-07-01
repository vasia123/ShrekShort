import { Link } from 'react-router-dom'
import { charById, scenes } from '../lib/data'
import { FILM_BY_ID } from '../data/films'

// Ситуации/локации, в которых пересекались персонажи — прямой ответ на запрос
// «в каких ситуациях встречались».
export default function Scenes() {
  return (
    <div>
      <h1>Сцены и ситуации встреч</h1>
      <p className="subtitle">
        Ключевые локации и моменты, где пересекаются персонажи — удобно для
        восстановления сюжета в памяти.
      </p>

      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
        {scenes.map((s) => {
          const film = FILM_BY_ID[s.film]
          return (
            <div key={s.id} className="card" style={{ padding: '1rem' }}>
              <div
                className="badge"
                style={{ background: film.color, alignSelf: 'flex-start', marginBottom: 6 }}
              >
                {film.title.ru}
              </div>
              <h3 style={{ margin: '0.2rem 0' }}>{s.title}</h3>
              <p className="muted" style={{ marginTop: 0 }}>
                📍 {s.location}
              </p>
              <p>{s.description}</p>
              <div>
                <strong>Участники:</strong>
                <div style={{ marginTop: 4 }}>
                  {s.characters.map((id) => {
                    const c = charById.get(id)
                    if (!c) return null
                    return (
                      <Link key={id} to={`/characters/${id}`} className="pill">
                        {c.name.ru}
                      </Link>
                    )
                  })}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
