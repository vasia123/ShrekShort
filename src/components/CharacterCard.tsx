import { Link } from 'react-router-dom'
import type { Character } from '../data/types'
import { assetUrl } from '../lib/data'
import FilmBadges from './FilmBadges'

export default function CharacterCard({ character }: { character: Character }) {
  const img = assetUrl(character.image)
  return (
    <Link to={`/characters/${character.id}`} className="card">
      {img ? (
        <img className="card-img" src={img} alt={character.name.ru} loading="lazy" />
      ) : (
        <div className="card-img placeholder">🧅</div>
      )}
      <div className="card-body">
        <div className="card-name">{character.name.ru}</div>
        {character.name.ru !== character.name.en && (
          <div className="card-sub">{character.name.en}</div>
        )}
        <div style={{ marginTop: 4 }}>
          <FilmBadges films={character.films} />
        </div>
      </div>
    </Link>
  )
}
