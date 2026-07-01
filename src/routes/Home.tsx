import { Link } from 'react-router-dom'
import { assetUrl, characters, relationships, charactersWithImage } from '../lib/data'
import { loadSrs, stats } from '../lib/srs'

const TILES = [
  { to: '/characters', emoji: '🗂️', title: 'Персонажи', desc: 'Досье на всех — от Шрэка до самых мелких камео.' },
  { to: '/map', emoji: '🕸️', title: 'Карта связей', desc: 'Кто кому друг, враг, родня и любовь.' },
  { to: '/scenes', emoji: '🎬', title: 'Сцены', desc: 'Где и в каких ситуациях пересекались герои.' },
  { to: '/matrix', emoji: '✅', title: 'Матрица', desc: 'Кто в каком фильме появлялся.' },
  { to: '/timeline', emoji: '📅', title: 'Хронология', desc: 'Дебюты персонажей по фильмам.' },
  { to: '/quiz', emoji: '❓', title: 'Квизы', desc: 'Угадай по картинке, цитате, фильму и связям.' },
  { to: '/flashcards', emoji: '🃏', title: 'Карточки', desc: 'Интервальное повторение для зубрёжки.' },
]

// Детерминированный «персонаж дня»: индекс по номеру дня в году.
function charOfTheDay() {
  const now = new Date()
  const dayOfYear = Math.floor(
    (now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 86400000,
  )
  return charactersWithImage[dayOfYear % charactersWithImage.length]
}

export default function Home() {
  const s = stats(loadSrs())
  const cod = charOfTheDay()

  return (
    <div>
      <div className="hero">
        <h1>🧅 ShrekShort</h1>
        <p className="subtitle">
          Фанатский тренажёр памяти по вселенной Шрэка: полное покрытие персонажей,
          карта связей и квизы для подготовки.
        </p>
        <div className="stat-row">
          <div className="stat">
            <b>{characters.length}</b> персонажей
          </div>
          <div className="stat">
            <b>{relationships.length}</b> связей
          </div>
          <div className="stat">
            <b>{s.learned}</b> выучено тобой
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem' }}>
        <Link
          to={`/characters/${cod.id}`}
          className="card"
          style={{ flexDirection: 'row', alignItems: 'center', gap: '1rem', padding: '0.8rem' }}
        >
          {cod.image && (
            <img
              src={assetUrl(cod.image)!}
              alt={cod.name.ru}
              style={{ width: 90, height: 90, objectFit: 'cover', borderRadius: 12 }}
            />
          )}
          <div>
            <div className="muted">🎲 Персонаж дня</div>
            <div style={{ fontSize: '1.3rem', fontWeight: 800 }}>{cod.name.ru}</div>
            <div className="muted">{cod.facts[0] ?? cod.name.en}</div>
          </div>
        </Link>
      </div>

      <div className="tiles">
        {TILES.map((t) => (
          <Link key={t.to} to={t.to} className="tile">
            <div className="tile-emoji">{t.emoji}</div>
            <h3>{t.title}</h3>
            <p>{t.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
