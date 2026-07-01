// Скрапер WikiShrek (Fandom / MediaWiki API).
// Тянет персонажей по категориям фильмов, их изображения-превью и вступительный
// текст. Пишет "сырой" дамп в scripts/.cache/raw.json и скачивает картинки в
// public/images/characters/. Идемпотентен: повторный запуск обновляет данные.
//
// Запуск: npm run fetch:wiki
//
// ВНИМАНИЕ по правам: изображения — кадры DreamWorks с Fandom. Проект
// некоммерческий фанатский; храним уменьшенные превью + атрибуцию (imageSource).

import { writeFile, mkdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const CACHE_DIR = path.join(__dirname, '.cache')
const IMG_DIR = path.join(ROOT, 'public', 'images', 'characters')

const API = 'https://shrek.fandom.com/api.php'
const UA = 'ShrekShort-fan-quiz-tool/0.1 (educational fan project)'

// Категория вики -> id фильма в нашей модели.
// "Puss in Boots Characters" на этой вики покрывает оба фильма про Кота;
// разделение puss1/puss2 делается вручную в src/data/overlay.json.
const FILM_CATEGORIES = {
  'Category:Shrek Characters': 'shrek1',
  'Category:Shrek 2 Characters': 'shrek2',
  'Category:Shrek the Third Characters': 'shrek3',
  'Category:Shrek Forever After Characters': 'shrek4',
  'Category:Puss in Boots Characters': 'puss1',
}

const THUMB_SIZE = 400
const PAUSE_MS = 250

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function api(params) {
  const url = new URL(API)
  url.search = new URLSearchParams({ format: 'json', ...params }).toString()
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA } })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return await res.json()
    } catch (err) {
      if (attempt === 3) throw err
      await sleep(1000 * 2 ** attempt)
    }
  }
}

// Все члены категории (namespace 0) с учётом continuation.
async function categoryMembers(category) {
  const titles = []
  let cont = {}
  do {
    const data = await api({
      action: 'query',
      list: 'categorymembers',
      cmtitle: category,
      cmnamespace: '0',
      cmlimit: '500',
      cmprop: 'title',
      ...cont,
    })
    for (const m of data.query?.categorymembers ?? []) titles.push(m.title)
    cont = data.continue ?? null
    if (cont) await sleep(PAUSE_MS)
  } while (cont)
  return titles
}

// Пакетно тянем thumbnail + extract + fullurl для списка тайтлов (по 50).
async function fetchDetails(titles) {
  const out = {}
  for (let i = 0; i < titles.length; i += 50) {
    const batch = titles.slice(i, i + 50)
    const data = await api({
      action: 'query',
      titles: batch.join('|'),
      prop: 'pageimages|extracts|info',
      piprop: 'thumbnail',
      pithumbsize: String(THUMB_SIZE),
      exintro: '1',
      explaintext: '1',
      inprop: 'url',
      redirects: '1',
    })
    for (const pg of Object.values(data.query?.pages ?? {})) {
      if (pg.missing !== undefined) continue
      out[pg.title] = {
        pageid: pg.pageid,
        title: pg.title,
        extract: pg.extract ?? '',
        thumbnail: pg.thumbnail?.source ?? null,
        url: pg.fullurl ?? `https://shrek.fandom.com/wiki/${encodeURIComponent(pg.title)}`,
      }
    }
    process.stdout.write(`  detail ${Math.min(i + 50, titles.length)}/${titles.length}\r`)
    await sleep(PAUSE_MS)
  }
  process.stdout.write('\n')
  return out
}

export function slugify(title) {
  return title
    .toLowerCase()
    .replace(/["'’.]/g, '')
    .replace(/[^a-z0-9а-я]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
}

function extFromUrl(url) {
  const m = url.match(/\.(png|jpe?g|gif|webp)/i)
  return m ? m[1].toLowerCase().replace('jpeg', 'jpg') : 'jpg'
}

async function downloadImage(url, dest) {
  if (existsSync(dest)) return true
  try {
    const res = await fetch(url, { headers: { 'User-Agent': UA } })
    if (!res.ok) return false
    const buf = Buffer.from(await res.arrayBuffer())
    await writeFile(dest, buf)
    return true
  } catch {
    return false
  }
}

async function main() {
  await mkdir(CACHE_DIR, { recursive: true })
  await mkdir(IMG_DIR, { recursive: true })

  // 1. Собираем title -> Set(filmId) по категориям.
  const filmsByTitle = new Map()
  for (const [category, filmId] of Object.entries(FILM_CATEGORIES)) {
    console.log(`Категория ${category} …`)
    const titles = await categoryMembers(category)
    for (const t of titles) {
      if (!filmsByTitle.has(t)) filmsByTitle.set(t, new Set())
      filmsByTitle.get(t).add(filmId)
    }
    console.log(`  ${titles.length} персонажей`)
  }

  const allTitles = [...filmsByTitle.keys()].sort()
  console.log(`\nВсего уникальных персонажей: ${allTitles.length}`)

  // 2. Детали.
  console.log('Тяну детали (превью, описание, ссылки)…')
  const details = await fetchDetails(allTitles)

  // 3. Скачиваем картинки и собираем сырой список.
  console.log('Скачиваю превью…')
  const raw = []
  let imgOk = 0
  for (const title of allTitles) {
    const d = details[title]
    if (!d) continue
    const id = slugify(title)
    let image = null
    if (d.thumbnail) {
      const ext = extFromUrl(d.thumbnail)
      const file = `${id}.${ext}`
      const ok = await downloadImage(d.thumbnail, path.join(IMG_DIR, file))
      if (ok) {
        image = `images/characters/${file}`
        imgOk++
      }
      await sleep(80)
    }
    raw.push({
      id,
      title,
      films: [...filmsByTitle.get(title)],
      extract: d.extract,
      thumbnail: d.thumbnail,
      image,
      wiki: d.url,
    })
  }
  console.log(`Картинок скачано: ${imgOk}/${allTitles.length}`)

  await writeFile(path.join(CACHE_DIR, 'raw.json'), JSON.stringify(raw, null, 2))
  console.log(`Сырой дамп: scripts/.cache/raw.json (${raw.length} записей)`)
  console.log('Теперь запусти: npm run build:data')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
