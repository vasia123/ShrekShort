// Сборка финальных данных приложения из сырого дампа вики + ручного overlay.
// Идемпотентна и НЕ трогает сеть — можно запускать после правок overlay.json.
//
// Вход:  scripts/.cache/raw.json         (из fetch-wiki.mjs)
//        src/data/overlay.json           (ручная куратура: ru-имена, факты, связи…)
// Выход: src/data/characters.json, relationships.json, scenes.json, quotes.json
//
// Запуск: npm run build:data

import { readFile, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const RAW = path.join(__dirname, '.cache', 'raw.json')
const DATA_DIR = path.join(ROOT, 'src', 'data')
const OVERLAY = path.join(DATA_DIR, 'overlay.json')

const CREDIT = 'WikiShrek (Fandom) — © DreamWorks Animation. Fair use, фанатский проект.'

function firstSentences(text, max = 2) {
  if (!text) return []
  const clean = text.replace(/\s+/g, ' ').trim()
  const parts = clean.match(/[^.!?]+[.!?]+/g) ?? [clean]
  const picked = parts.slice(0, max).join(' ').trim()
  return picked ? [picked] : []
}

async function readJson(file, fallback) {
  if (!existsSync(file)) return fallback
  return JSON.parse(await readFile(file, 'utf8'))
}

async function main() {
  if (!existsSync(RAW)) {
    console.error('Нет scripts/.cache/raw.json — сначала запусти npm run fetch:wiki')
    process.exit(1)
  }
  const raw = JSON.parse(await readFile(RAW, 'utf8'))
  const overlay = await readJson(OVERLAY, { characters: {}, relationships: [], scenes: [], quotes: {} })
  const ov = overlay.characters ?? {}
  const quotesStore = overlay.quotes ?? {}

  // Индекс цитат по персонажу.
  const quotesByChar = {}
  for (const [qid, q] of Object.entries(quotesStore)) {
    ;(quotesByChar[q.character] ??= []).push(qid)
  }

  const characters = raw.map((r) => {
    const o = ov[r.id] ?? {}
    const nameEn = o.name?.en ?? r.title
    return {
      id: r.id,
      name: { ru: o.name?.ru ?? nameEn, en: nameEn },
      aliases: o.aliases ?? [],
      image: r.image ?? null,
      imageSource: r.thumbnail
        ? { url: r.thumbnail, license: 'Fandom / DreamWorks (fair use)', credit: CREDIT }
        : null,
      species: o.species ?? 'Неизвестно',
      role: o.role ?? 'minor',
      faction: o.faction ?? 'Прочие',
      films: o.films ?? r.films,
      facts: o.facts ?? firstSentences(r.extract),
      quotes: quotesByChar[r.id] ?? [],
      wiki: r.wiki,
    }
  })

  // Связи и сцены оставляем только между известными персонажами.
  const known = new Set(characters.map((c) => c.id))
  const relationships = (overlay.relationships ?? []).filter(
    (r) => known.has(r.source) && known.has(r.target),
  )
  const scenes = (overlay.scenes ?? []).filter((s) =>
    (s.characters ?? []).every((c) => known.has(c)),
  )

  characters.sort((a, b) => a.name.ru.localeCompare(b.name.ru, 'ru'))

  await writeFile(path.join(DATA_DIR, 'characters.json'), JSON.stringify(characters, null, 2))
  await writeFile(path.join(DATA_DIR, 'relationships.json'), JSON.stringify(relationships, null, 2))
  await writeFile(path.join(DATA_DIR, 'scenes.json'), JSON.stringify(scenes, null, 2))
  await writeFile(path.join(DATA_DIR, 'quotes.json'), JSON.stringify(quotesStore, null, 2))

  const withImg = characters.filter((c) => c.image).length
  const curated = characters.filter((c) => ov[c.id]).length
  console.log(`characters.json: ${characters.length} (с картинками ${withImg}, курировано ${curated})`)
  console.log(`relationships.json: ${relationships.length}`)
  console.log(`scenes.json: ${scenes.length}`)
  console.log(`quotes.json: ${Object.keys(quotesStore).length}`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
