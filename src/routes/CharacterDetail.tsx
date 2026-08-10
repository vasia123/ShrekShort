import { Link, useParams } from 'react-router-dom'
import { assetUrl, getCharacter, neighborsOf, quotes } from '../lib/data'
import { FILM_BY_ID, RELATION_META, ROLE_META } from '../data/films'
import FilmBadges from '../components/FilmBadges'

export default function CharacterDetail() {
  const { id } = useParams()
  const character = id ? getCharacter(id) : undefined

  if (!character) {
    return (
      <div>
        <p>Персонаж не найден.</p>
        <Link to="/characters">← Ко всем персонажам</Link>
      </div>
    )
  }

  const img = assetUrl(character.image)
  const neighbors = neighborsOf(character.id)
  const charQuotes = character.quotes.map((qid) => quotes[qid]).filter(Boolean)

  return (
    <div>
      <p>
        <Link to="/characters">← Все персонажи</Link>
      </p>
      <div className="detail">
        <div>
          {img ? (
            <img className="detail-img" src={img} alt={character.name.ru} />
          ) : (
            <div className="detail-img card-img placeholder" style={{ aspectRatio: '1/1' }}>
              🧅
            </div>
          )}
          <p style={{ marginTop: '0.8rem' }}>
            <FilmBadges films={character.films} />
          </p>
          <p>
            <span className="pill">{character.species}</span>
            <span
              className="pill"
              style={{ background: ROLE_META[character.role].color, color: '#fff' }}
            >
              {ROLE_META[character.role].label}
            </span>
            <span className="pill">{character.faction}</span>
          </p>
          <p>
            <a href={character.wiki} target="_blank" rel="noreferrer">
              Открыть на WikiShrek ↗
            </a>
          </p>
        </div>

        <div>
          <h1 style={{ marginBottom: 0 }}>{character.name.ru}</h1>
          {character.name.ru !== character.name.en && (
            <p className="subtitle">{character.name.en}</p>
          )}
          {character.aliases.length > 0 && (
            <p className="muted">Также известен как: {character.aliases.join(', ')}</p>
          )}

          <h3>Факты</h3>
          {character.facts.length > 0 ? (
            <ul className="fact-list">
              {character.facts.map((f, i) => (
                <li key={i}>{f}</li>
              ))}
            </ul>
          ) : (
            <p className="muted">Фактов пока нет — можно добавить в overlay.json.</p>
          )}

          <h3>Появления в фильмах</h3>
          <ul>
            {character.films.map((f) => (
              <li key={f}>
                {FILM_BY_ID[f].title.ru} ({FILM_BY_ID[f].year})
              </li>
            ))}
          </ul>

          {charQuotes.length > 0 && (
            <>
              <h3>Цитаты</h3>
              {charQuotes.map((qq, i) => (
                <blockquote key={i} className="quote">
                  «{qq.text}»
                </blockquote>
              ))}
            </>
          )}

          <h3>Связи ({neighbors.length})</h3>
          {neighbors.length > 0 ? (
            <ul className="rel-list">
              {neighbors.map(({ rel, other }, i) => (
                <li key={i}>
                  <span
                    className="rel-type"
                    style={{ background: RELATION_META[rel.type].color }}
                  >
                    {RELATION_META[rel.type].label}
                  </span>
                  <Link to={`/characters/${other.id}`}>{other.name.ru}</Link>
                  <span className="muted"> — {rel.label}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">
              Связи для этого персонажа ещё не размечены.{' '}
              <Link to="/map">Смотреть общую карту связей →</Link>
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
