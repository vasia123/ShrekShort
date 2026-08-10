import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { assetUrl, characters } from '../lib/data'
import { FILM_BY_ID } from '../data/films'
import { dueIds, grade, loadSrs, saveSrs, stats, type SrsState } from '../lib/srs'
import type { FilmId } from '../data/types'

// Колода: персонажи с картинкой (по ней тренируем узнавание).
const DECK = characters.filter((c) => c.image)
const DECK_IDS = DECK.map((c) => c.id)

export default function Flashcards() {
  const [srs, setSrs] = useState<SrsState>(() => loadSrs())
  const [flipped, setFlipped] = useState(false)
  const [pos, setPos] = useState(0)

  const queue = useMemo(() => {
    const due = dueIds(srs, DECK_IDS)
    return due.length > 0 ? due : DECK_IDS
    // пересобираем очередь при смене сессии
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [srs.session])

  const currentId = queue[pos % queue.length]
  const c = characters.find((x) => x.id === currentId)!
  const s = stats(srs)

  function rate(known: boolean) {
    let next = grade(srs, currentId, known)
    setFlipped(false)
    if (pos + 1 >= queue.length) {
      // конец круга — новая сессия, очередь пересоберётся
      next = { ...next, session: next.session + 1 }
      setPos(0)
    } else {
      setPos((p) => p + 1)
    }
    setSrs(next)
    saveSrs(next)
  }

  function resetProgress() {
    const fresh: SrsState = { session: 0, cards: {} }
    setSrs(fresh)
    saveSrs(fresh)
    setPos(0)
    setFlipped(false)
  }

  return (
    <div>
      <h1>Флеш-карточки</h1>
      <p className="subtitle">
        Интервальное повторение: карточки, которые ты знаешь, показываются реже.
        Прогресс сохраняется в браузере.
      </p>

      <div className="stat-row" style={{ marginBottom: '1rem' }}>
        <div className="stat">
          <b>{s.learned}</b> выучено
        </div>
        <div className="stat">
          <b>{s.seen}</b> в работе
        </div>
        <div className="stat">
          <b>{DECK.length}</b> всего
        </div>
        <div className="stat">
          <b>{queue.length}</b> к повтору
        </div>
      </div>

      <div className="flashcard">
        {!flipped ? (
          <>
            {c.image && (
              <img
                src={assetUrl(c.image)!}
                alt="персонаж"
                style={{ maxHeight: 240, maxWidth: '100%', borderRadius: 12 }}
              />
            )}
            <p className="muted">Кто это? Вспомни имя и факты.</p>
            <button className="primary" onClick={() => setFlipped(true)}>
              Показать ответ
            </button>
          </>
        ) : (
          <>
            <h2 style={{ marginBottom: 2 }}>{c.name.ru}</h2>
            {c.name.ru !== c.name.en && <p className="muted">{c.name.en}</p>}
            <p>
              <span className="pill">{c.species}</span>
              <span className="pill">{c.faction}</span>
            </p>
            <p className="muted">
              {c.films.map((f: FilmId) => FILM_BY_ID[f].title.ru).join(' · ')}
            </p>
            {c.facts.length > 0 && (
              <ul className="fact-list" style={{ textAlign: 'left', display: 'inline-block' }}>
                {c.facts.slice(0, 3).map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
            )}
            <p>
              <Link to={`/characters/${c.id}`}>Открыть карточку →</Link>
            </p>
            <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'center', marginTop: '0.5rem' }}>
              <button onClick={() => rate(false)} style={{ background: '#f3c1c1' }}>
                Не знал
              </button>
              <button className="primary" onClick={() => rate(true)}>
                Знал ✓
              </button>
            </div>
          </>
        )}
      </div>

      <p className="center" style={{ marginTop: '1rem' }}>
        <button onClick={resetProgress}>Сбросить прогресс</button>
      </p>
    </div>
  )
}
