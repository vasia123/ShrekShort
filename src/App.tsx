import { NavLink, Route, Routes } from 'react-router-dom'
import Home from './routes/Home'
import Characters from './routes/Characters'
import CharacterDetail from './routes/CharacterDetail'
import MapView from './routes/MapView'
import Quiz from './routes/Quiz'
import Flashcards from './routes/Flashcards'
import Matrix from './routes/Matrix'
import Timeline from './routes/Timeline'
import Scenes from './routes/Scenes'

const NAV = [
  { to: '/', label: 'Главная', end: true },
  { to: '/characters', label: 'Персонажи' },
  { to: '/map', label: 'Карта связей' },
  { to: '/scenes', label: 'Сцены' },
  { to: '/matrix', label: 'Матрица' },
  { to: '/timeline', label: 'Хронология' },
  { to: '/quiz', label: 'Квизы' },
  { to: '/flashcards', label: 'Карточки' },
]

export default function App() {
  return (
    <div className="app">
      <header className="topbar">
        <NavLink to="/" className="brand">
          <span className="brand-emoji">🧅</span> ShrekShort
        </NavLink>
        <nav className="nav">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              {n.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/characters" element={<Characters />} />
          <Route path="/characters/:id" element={<CharacterDetail />} />
          <Route path="/map" element={<MapView />} />
          <Route path="/scenes" element={<Scenes />} />
          <Route path="/matrix" element={<Matrix />} />
          <Route path="/timeline" element={<Timeline />} />
          <Route path="/quiz" element={<Quiz />} />
          <Route path="/flashcards" element={<Flashcards />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>

      <footer className="footer">
        <p>
          Фанатский некоммерческий проект для подготовки к квизам. Изображения и факты — с{' '}
          <a href="https://shrek.fandom.com" target="_blank" rel="noreferrer">
            WikiShrek (Fandom)
          </a>{' '}
          · © DreamWorks Animation (fair use). Shrek™ — торговая марка DreamWorks.
        </p>
      </footer>
    </div>
  )
}
