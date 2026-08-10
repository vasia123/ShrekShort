import { useEffect, useState } from 'react'
import { MODE_LABELS, nextQuestion, type Question, type QuizMode } from '../lib/quiz'
import { load, save } from '../lib/storage'

const MODES: QuizMode[] = ['mixed', 'image', 'quote', 'film', 'relation']

export default function Quiz() {
  const [mode, setMode] = useState<QuizMode>('mixed')
  const [q, setQ] = useState<Question | null>(null)
  const [chosen, setChosen] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [asked, setAsked] = useState(0)
  const [best, setBest] = useState(() => load<number>('quiz-best', 0))

  useEffect(() => {
    setQ(nextQuestion(mode))
    setChosen(null)
    setScore(0)
    setAsked(0)
  }, [mode])

  if (!q) return null

  function answer(i: number) {
    if (chosen !== null) return
    setChosen(i)
    setAsked((a) => a + 1)
    if (i === q!.correct) setScore((s) => s + 1)
  }

  function next() {
    const newScore = score
    if (newScore > best) {
      setBest(newScore)
      save('quiz-best', newScore)
    }
    setQ(nextQuestion(mode))
    setChosen(null)
  }

  return (
    <div>
      <h1>Квизы</h1>
      <p className="subtitle">Проверь себя. Счёт за серию: правильных подряд не требуется — считаем всего верных.</p>

      <div className="chips" style={{ marginBottom: '1.2rem' }}>
        {MODES.map((m) => (
          <button
            key={m}
            className={mode === m ? 'chip active' : 'chip'}
            onClick={() => setMode(m)}
          >
            {MODE_LABELS[m]}
          </button>
        ))}
      </div>

      <div className="stat-row" style={{ marginBottom: '1rem' }}>
        <div className="stat">
          <b>{score}</b> верно
        </div>
        <div className="stat">
          <b>{asked}</b> вопросов
        </div>
        <div className="stat">
          <b>{best}</b> рекорд
        </div>
      </div>

      <div className="quiz-card">
        {q.image && <img className="quiz-img" src={q.image} alt="Кто это?" />}
        <h2 style={{ whiteSpace: 'pre-line', marginTop: 0 }}>{q.prompt}</h2>

        <div className="answers">
          {q.options.map((opt, i) => {
            let cls = 'answer btn'
            if (chosen !== null) {
              if (i === q.correct) cls += ' correct'
              else if (i === chosen) cls += ' wrong'
            }
            return (
              <button key={i} className={cls} onClick={() => answer(i)} disabled={chosen !== null}>
                {opt}
              </button>
            )
          })}
        </div>

        {chosen !== null && (
          <div style={{ marginTop: '1rem' }}>
            <p className={chosen === q.correct ? 'check' : ''}>
              {chosen === q.correct ? '✓ Верно!' : '✗ Мимо.'} {q.explain}
            </p>
            <button className="primary" onClick={next}>
              Следующий вопрос →
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
