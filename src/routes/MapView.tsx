import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import cytoscape from 'cytoscape'
import type { Core } from 'cytoscape'
import { charById, relationships } from '../lib/data'
import { FILMS, RELATION_META, ROLE_META } from '../data/films'
import type { FilmId, RelationType } from '../data/types'

const REL_TYPES = Object.keys(RELATION_META) as RelationType[]

export default function MapView() {
  const containerRef = useRef<HTMLDivElement>(null)
  const cyRef = useRef<Core | null>(null)
  const navigate = useNavigate()
  const [film, setFilm] = useState<FilmId | ''>('')
  const [type, setType] = useState<RelationType | ''>('')

  const edges = useMemo(
    () =>
      relationships.filter(
        (r) =>
          (!film || r.films.includes(film)) &&
          (!type || r.type === type) &&
          charById.has(r.source) &&
          charById.has(r.target),
      ),
    [film, type],
  )

  useEffect(() => {
    if (!containerRef.current) return

    // Узлы только для персонажей, участвующих в отфильтрованных связях.
    const nodeIds = new Set<string>()
    edges.forEach((e) => {
      nodeIds.add(e.source)
      nodeIds.add(e.target)
    })

    const elements: cytoscape.ElementDefinition[] = []
    nodeIds.forEach((id) => {
      const c = charById.get(id)!
      elements.push({
        data: {
          id,
          label: c.name.ru,
          color: ROLE_META[c.role].color,
          size: 24 + ROLE_META[c.role].weight * 6,
        },
      })
    })
    edges.forEach((e, i) => {
      elements.push({
        data: {
          id: `e${i}`,
          source: e.source,
          target: e.target,
          label: e.label,
          color: RELATION_META[e.type].color,
        },
      })
    })

    const cy = cytoscape({
      container: containerRef.current,
      elements,
      style: [
        {
          selector: 'node',
          style: {
            'background-color': 'data(color)',
            label: 'data(label)',
            width: 'data(size)',
            height: 'data(size)',
            'font-size': 11,
            'font-weight': 'bold' as const,
            color: '#2b2b22',
            'text-outline-color': '#f4f1e8',
            'text-outline-width': 2,
            'text-valign': 'bottom' as const,
            'text-margin-y': 3,
          },
        },
        {
          selector: 'edge',
          style: {
            'line-color': 'data(color)',
            'target-arrow-color': 'data(color)',
            width: 2.5,
            'curve-style': 'bezier' as const,
            label: 'data(label)',
            'font-size': 8,
            color: '#555',
            'text-rotation': 'autorotate' as const,
            'text-background-color': '#f4f1e8',
            'text-background-opacity': 0.8,
            'text-background-padding': '2',
          },
        },
        {
          selector: '.faded',
          style: { opacity: 0.15 },
        },
        {
          selector: '.highlight',
          style: { opacity: 1, 'border-width': 3, 'border-color': '#33500f' },
        },
      ],
      layout: { name: 'cose', animate: false, padding: 30, nodeRepulsion: () => 12000 },
      wheelSensitivity: 0.3,
    })

    // Подсветка соседей при наведении.
    cy.on('mouseover', 'node', (evt) => {
      const n = evt.target
      cy.elements().addClass('faded')
      n.removeClass('faded').addClass('highlight')
      n.neighborhood().removeClass('faded')
    })
    cy.on('mouseout', 'node', () => {
      cy.elements().removeClass('faded').removeClass('highlight')
    })
    // Клик по узлу — переход на карточку.
    cy.on('tap', 'node', (evt) => {
      navigate(`/characters/${evt.target.id()}`)
    })

    cyRef.current = cy
    return () => {
      cy.destroy()
      cyRef.current = null
    }
  }, [edges, navigate])

  return (
    <div>
      <h1>Карта связей</h1>
      <p className="subtitle">
        Кто с кем связан во вселенной Шрэка. Наведи на узел, чтобы увидеть его
        окружение; кликни — откроется карточка.
      </p>

      <div className="filters">
        <select value={film} onChange={(e) => setFilm(e.target.value as FilmId | '')}>
          <option value="">Все фильмы</option>
          {FILMS.map((f) => (
            <option key={f.id} value={f.id}>
              {f.title.ru}
            </option>
          ))}
        </select>
        <select value={type} onChange={(e) => setType(e.target.value as RelationType | '')}>
          <option value="">Все типы связей</option>
          {REL_TYPES.map((t) => (
            <option key={t} value={t}>
              {RELATION_META[t].label}
            </option>
          ))}
        </select>
        <span className="muted">Связей: {edges.length}</span>
      </div>

      <div className="legend">
        {REL_TYPES.map((t) => (
          <span key={t} className="legend-item">
            <span className="legend-swatch" style={{ background: RELATION_META[t].color }} />
            {RELATION_META[t].label}
          </span>
        ))}
      </div>

      <div ref={containerRef} className="cy-container" />

      <div className="legend" style={{ marginTop: '0.8rem' }}>
        <span className="muted">Размер и цвет узла — роль:</span>
        {(Object.keys(ROLE_META) as (keyof typeof ROLE_META)[]).map((r) => (
          <span key={r} className="legend-item">
            <span className="legend-swatch" style={{ background: ROLE_META[r].color }} />
            {ROLE_META[r].label}
          </span>
        ))}
      </div>
    </div>
  )
}
