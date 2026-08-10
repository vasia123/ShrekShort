import { useMemo, useState } from 'react'
import { characters, uniqueValues } from '../lib/data'
import { FILMS } from '../data/films'
import type { FilmId } from '../data/types'
import CharacterCard from '../components/CharacterCard'

const ROLES: { id: string; label: string }[] = [
  { id: 'protagonist', label: 'Главные' },
  { id: 'ally', label: 'Союзники' },
  { id: 'villain', label: 'Злодеи' },
  { id: 'minor', label: 'Второстепенные' },
  { id: 'cameo', label: 'Камео' },
]

export default function Characters() {
  const [q, setQ] = useState('')
  const [film, setFilm] = useState<FilmId | ''>('')
  const [role, setRole] = useState('')
  const [faction, setFaction] = useState('')

  const factions = useMemo(() => uniqueValues('faction'), [])

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return characters.filter((c) => {
      if (film && !c.films.includes(film)) return false
      if (role && c.role !== role) return false
      if (faction && c.faction !== faction) return false
      if (needle) {
        const hay = [c.name.ru, c.name.en, ...c.aliases].join(' ').toLowerCase()
        if (!hay.includes(needle)) return false
      }
      return true
    })
  }, [q, film, role, faction])

  return (
    <div>
      <h1>Персонажи</h1>
      <p className="subtitle">
        Полное покрытие франшизы — {characters.length} персонажей, включая самых
        третьестепенных.
      </p>

      <div className="filters">
        <input
          type="search"
          placeholder="Поиск по имени…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          style={{ minWidth: 220 }}
        />
        <select value={film} onChange={(e) => setFilm(e.target.value as FilmId | '')}>
          <option value="">Все фильмы</option>
          {FILMS.map((f) => (
            <option key={f.id} value={f.id}>
              {f.title.ru}
            </option>
          ))}
        </select>
        <select value={faction} onChange={(e) => setFaction(e.target.value)}>
          <option value="">Все фракции</option>
          {factions.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
      </div>

      <div className="chips" style={{ marginBottom: '1.2rem' }}>
        <button
          className={role === '' ? 'chip active' : 'chip'}
          onClick={() => setRole('')}
        >
          Все роли
        </button>
        {ROLES.map((r) => (
          <button
            key={r.id}
            className={role === r.id ? 'chip active' : 'chip'}
            onClick={() => setRole(role === r.id ? '' : r.id)}
          >
            {r.label}
          </button>
        ))}
      </div>

      <p className="muted">Найдено: {filtered.length}</p>

      <div className="grid">
        {filtered.map((c) => (
          <CharacterCard key={c.id} character={c} />
        ))}
      </div>
      {filtered.length === 0 && <p className="center muted">Ничего не найдено 🧅</p>}
    </div>
  )
}
