
// 1. IMPORTY
// Externé knižnice
import express from 'express' // server na API endpoint (GET, POST, PUT, DELETE)
import session from 'express-session' // Správa prihlásenia používateľov cez sessions a HTTP cookies
import multer from 'multer' // Spracovanie nahraných súborov z formulárov (multipart/form-data)

import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto' // Generovanie náhodnej soli (salt), bezpečné hashovanie a porovnávanie hesiel
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises' // Asynchrónna práca so súbormi a priečinkami (vytvorenie priečinka, čítanie, zápis, mazanie)
import path from 'node:path' // Bezpečné skladanie ciest, čítanie prípon a overovanie ciest k súborom
import { fileURLToPath } from 'node:url' // Prevod URL cesty (import.meta.url) na klasickú cestu na disku (vyžaduje ju napr. multer a express.static)
import { promisify } from 'node:util' // Prevod callback funkcie (scrypt) na modernú funkciu s async/await

// =============================================
// 2. ZÁKLADNÁ KONFIGURÁCIA A CESTY K SÚBOROM
// =============================================

const app = express()
const port = Number(process.env.PORT || 3001)
const isProduction = process.env.NODE_ENV === 'production'
const scrypt = promisify(scryptCallback)
const frontendDir = fileURLToPath(new URL('../dist/', import.meta.url))

// JSON súbory v priečinku ./storage/
const usersFile = new URL('./storage/uzivatelia.json', import.meta.url)
const eventsFile = new URL('./storage/akcie.json', import.meta.url)
const routesFile = new URL('./storage/trasy.json', import.meta.url)
const galleryFile = new URL('./storage/galeria.json', import.meta.url)
const settingsFile = new URL('./storage/nastavenia.json', import.meta.url)
const contactFile = new URL('./storage/formular.json', import.meta.url)
const reportFile = new URL('./storage/NahlasenieChyby.json', import.meta.url)
const clientErrorsFile = new URL('./storage/ClientError.json', import.meta.url)

// Nové obrázky ukladaj spolu s optimalizovanými fotografiami.
const uploadDir = new URL('../public/IMG/', import.meta.url)
const uploadDirPath = fileURLToPath(uploadDir)
const optimizedImagesDirPath = path.join(uploadDirPath, 'OptimalizovaneFotografie')

function normalizeStoredImageSrc(src) {
  if (typeof src !== 'string' || !src || /^https?:\/\//i.test(src)) return src
  return src.replace(/^\/+/, '')
}

function toPublicImageSrc(src) {
  if (typeof src !== 'string' || !src || /^https?:\/\//i.test(src)) return src
  return `/${src.replace(/^\/+/, '')}`
}

if (isProduction && !process.env.SESSION_SECRET) {
  throw new Error('V produkcii musí byť nastavená premenná SESSION_SECRET.')
}

// ===============================================
// 3. KONŠTANTY A NASTAVENIE NAHRÁVANIA (MULTER)
// ===============================================

const allowedImageTypes = new Map([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
  ['image/gif', '.gif'],
])

const optionalEventFields = [
  'time',
  'place',
  'meeting',
  'route',
  'entry',
  'text',
  'bring',
  'image',
  'source',
  'sourceUrl',
]

const eventMonthLabels = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MÁJ',
  'JÚN',
  'JÚL',
  'AUG',
  'SEP',
  'OKT',
  'NOV',
  'DEC',
]

const uploadGalleryImage = multer({
  storage: multer.diskStorage({
    destination: (_request, _file, callback) => {
      callback(null, optimizedImagesDirPath)
    },
    filename: (_request, file, callback) => {
      const originalExt = path.extname(file.originalname)
      const ext = allowedImageTypes.get(file.mimetype) || originalExt.toLowerCase()
      const baseName = path
        .basename(file.originalname, originalExt)
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9_-]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '')
        .toLowerCase()

      callback(null, `${Date.now()}-${baseName || 'fotka'}${ext}`)
    },
  }),
  limits: {
    fileSize: 10 * 1024 * 1024, // max. 10 MB
  },
  fileFilter: (_request, file, callback) => {
    if (allowedImageTypes.has(file.mimetype)) {
      callback(null, true)
    } else {
      callback(new Error('Povolené sú len obrázky (JPG, PNG, WebP, GIF).'))
    }
  },
})

// ===================================================
// 4. POMOCNÉ FUNKCIE – ČÍTANIE A ZÁPIS JSON SÚBOROV
// ===================================================

async function readUsers() {
  const users = JSON.parse(await readFile(usersFile, 'utf8'))
  if (!Array.isArray(users)) {
    throw new Error('Súbor uzivatelia.json musí obsahovať JSON pole.')
  }
  return users
}

async function writeUsers(users) {
  await writeFile(usersFile, JSON.stringify(users, null, 2), 'utf8')
}

async function readEvents() {
  const events = JSON.parse(await readFile(eventsFile, 'utf8'))
  if (!Array.isArray(events)) {
    throw new Error('Súbor akcie.json musí obsahovať JSON pole.')
  }

  return events
}

async function writeEvents(events) {
  await writeFile(eventsFile, JSON.stringify(events, null, 2), 'utf8')
}

async function readGallery() {
  const gallery = JSON.parse(await readFile(galleryFile, 'utf8'))
  if (!Array.isArray(gallery)) {
    throw new Error('Súbor galeria.json musí obsahovať JSON pole.')
  }

  return gallery
}

async function writeGallery(gallery) {
  await writeFile(galleryFile, JSON.stringify(gallery, null, 2), 'utf8')
}

async function readSettings() {
  const settings = JSON.parse(await readFile(settingsFile, 'utf8'))
  if (!settings || typeof settings.phone !== 'string' || typeof settings.email !== 'string') {
    throw new Error('Súbor nastavenia.json má neplatný formát.')
  }
  return settings
}

async function writeSettings(settings) {
  await writeFile(settingsFile, JSON.stringify(settings, null, 2), 'utf8')
}

function getNextId(items) {
  const highestId = items.reduce((highest, item) => {
    return Number.isInteger(item?.id) ? Math.max(highest, item.id) : highest
  }, 0)

  return highestId + 1
}

// ==============================================
// 5. POMOCNÉ FUNKCIE – GALÉRIA, OBRÁZKY A AKCIE
// ==============================================

function findCollectionIndex(gallery, collectionId) {
  const id = Number(collectionId)
  return gallery.findIndex((entry) => entry && Number(entry.id) === id)
}

function getNextGalleryId(gallery) {
  return gallery.reduce((highest, entry) => Math.max(highest, Number(entry?.id) || 0), 0) + 1
}

function isValidImageSrc(value) {
  if (value.startsWith('IMG/OptimalizovaneFotografie/')) {
    return !value.includes('..') && !value.includes('?') && !value.includes('#')
  }
  if (value.startsWith('/')) {
    return (
      value.startsWith('/IMG/OptimalizovaneFotografie/') &&
      !value.includes('..') &&
      !value.includes('?') &&
      !value.includes('#')
    )
  }

  try {
    const parsed = new URL(value)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

async function deleteUnusedImageFile(src, gallery) {
  if (
    typeof src !== 'string' ||
    !(src.startsWith('/IMG/') || src.startsWith('IMG/')) ||
    src.includes('?') ||
    src.includes('#')
  ) {
    return
  }

  const isUsedInGallery = gallery.some(
    (entry) =>
      Array.isArray(entry?.photos) &&
      entry.photos.some((photo) => photo?.src === normalizeStoredImageSrc(src)),
  )
  if (isUsedInGallery) return

  const events = await readEvents()
  if (events.some((event) => event?.image === normalizeStoredImageSrc(src))) return

  const relativeSrc = src.startsWith('/IMG/') ? src.slice('/IMG/'.length) : src.slice('IMG/'.length)
  if (!relativeSrc || relativeSrc.includes('\0')) return

  const resolvedPath = path.resolve(uploadDirPath, relativeSrc)
  const relativeToDir = path.relative(uploadDirPath, resolvedPath)
  if (!relativeToDir || relativeToDir.startsWith('..') || path.isAbsolute(relativeToDir)) {
    return
  }

  await unlink(resolvedPath).catch((error) => {
    if (error.code !== 'ENOENT') {
      console.error('Nepodarilo sa zmazať súbor obrázka:', error)
    }
  })
}

function normalizeEventInput(input) {
  const dateInput = input?.date
  const parsedDate =
    typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateInput)
      ? new Date(`${dateInput}T00:00:00.000Z`)
      : null

  if (
    !input ||
    typeof input.title !== 'string' ||
    !input.title.trim() ||
    typeof input.category !== 'string' ||
    !input.category.trim() ||
    !parsedDate ||
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== dateInput
  ) {
    return { error: 'Názov, kategória a platný dátum sú povinné.' }
  }

  if (
    optionalEventFields.some(
      (field) => input[field] !== undefined && typeof input[field] !== 'string',
    )
  ) {
    return { error: 'Údaje akcie majú neplatný formát.' }
  }

  const [year, month, day] = dateInput.split('-')
  return {
    event: {
      date: `${Number(day)}.${Number(month)}.${year}`,
      month: eventMonthLabels[Number(month) - 1],
      title: input.title.trim(),
      category: input.category.trim(),
      ...Object.fromEntries(
        optionalEventFields.map((field) => [field, input[field]?.trim() || '']),
      ),
      image: normalizeStoredImageSrc(input.image?.trim() || ''),
    },
  }
}

// =================================================
// 6. POMOCNÉ FUNKCIE – HESLÁ, SESSION A OPRÁVNENIA
// ==================================================

async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex')
  const hash = await scrypt(password, salt, 64)
  return `${salt}:${hash.toString('hex')}`
}

async function verifyPassword(password, storedHash) {
  const [salt, hash] = typeof storedHash === 'string' ? storedHash.split(':') : []
  if (!/^[\da-f]{32}$/i.test(salt || '') || !/^[\da-f]{128}$/i.test(hash || '')) {
    return false
  }

  const expectedHash = Buffer.from(hash, 'hex')
  const actualHash = await scrypt(password, salt, expectedHash.length)
  return timingSafeEqual(expectedHash, actualHash)
}

async function migrateLegacyPasswords() {
  const users = await readUsers()
  let changed = false

  for (const user of users) {
    if (!user || typeof user !== 'object') {
      continue
    }

    if (typeof user.passwordHash === 'string' && 'heslo' in user) {
      delete user.heslo
      changed = true
    } else if (typeof user.heslo === 'string') {
      user.passwordHash = await hashPassword(user.heslo)
      delete user.heslo
      changed = true
    }
  }

  if (changed) {
    await writeUsers(users)
  }
}

async function createUserSession(request, user, rememberMe) {
  await new Promise((resolve, reject) => {
    request.session.regenerate((error) => {
      if (error) reject(error)
      else resolve()
    })
  })

  request.session.cookie.maxAge = rememberMe ? 30 * 24 * 60 * 60 * 1000 : null
  request.session.userId = user.id

  await new Promise((resolve, reject) => {
    request.session.save((error) => {
      if (error) reject(error)
      else resolve()
    })
  })
}

async function requireAuth(request, response, next) {
  try {
    if (!request.session.userId) {
      return response.status(401).json({ message: 'Vyžaduje sa prihlásenie.' })
    }

    const users = await readUsers()
    const user = users.find((item) => item?.id === request.session.userId)
    if (!user) {
      return response.status(401).json({ message: 'Používateľ neexistuje.' })
    }

    request.user = user
    return next()
  } catch (error) {
    return next(error)
  }
}

function requireAdmin(request, response, next) {
  if (!request.user) {
    return response.status(401).json({ message: 'Vyžaduje sa prihlásenie.' })
  }
  if (request.user.role !== 'admin') {
    return response.status(403).json({ message: 'Táto akcia je dostupná iba administrátorovi.' })
  }

  return next()
}

// ========================
// 7. GLOBÁLNY MIDDLEWARE
// =======================
app.set('trust proxy', 1)

app.use(express.json())
app.use('/IMG', express.static(uploadDirPath))
app.use(express.static(frontendDir))

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    },
  }),
)

// ===============================================
// 8. GET API – ČÍTANIE / SŤAHOVANIE (FETCH) DÁT
// ===============================================

// Načítanie trás z trasy.json
app.get('/api/trasy', async (_request, response, next) => {
  try {
    const trasy = JSON.parse(await readFile(routesFile, 'utf8'))
    if (!Array.isArray(trasy)) {
      throw new Error('Súbor trasy.json musí obsahovať JSON pole.')
    }

    return response.json(trasy)
  } catch (error) {
    return next(error)
  }
})

// Načítanie galérie z galeria.json
app.get('/api/galeria', async (_request, response, next) => {
  try {
    const gallery = await readGallery()
    return response.json(
      gallery.map((collection) => ({
        ...collection,
        photos: collection.photos.map((photo) => ({
          ...photo,
          src: toPublicImageSrc(photo.src),
        })),
      })),
    )
  } catch (error) {
    return next(error)
  }
})

app.get('/api/settings', async (_request, response, next) => {
  try {
    return response.json(await readSettings())
  } catch (error) {
    return next(error)
  }
})

// Načítanie zoznamu akcií z akcie.json
app.get('/api/events', async (_request, response, next) => {
  try {
    const events = await readEvents()
    return response.json(events.map((event) => ({ ...event, image: toPublicImageSrc(event.image) })))
  } catch (error) {
    return next(error)
  }
})

// Načítanie obľúbených akcií prihláseného používateľa
app.get('/api/favorites', requireAuth, (request, response, next) => {
  try {
    let favourites = request.user.favourites
    if (favourites === undefined) {
      favourites = []
    }

    if (
      !Array.isArray(favourites) ||
      !favourites.every((id) => Number.isInteger(id) && id > 0)
    ) {
      throw new Error('Zoznam obľúbených akcií má neplatný formát.')
    }

    return response.json({ favourites })
  } catch (error) {
    return next(error)
  }
})

// Overenie, či je používateľ aktuálne prihlásený
app.get('/api/auth/me', async (request, response, next) => {
  try {
    if (!request.session.userId) {
      return response.json({ authenticated: false })
    }

    const users = await readUsers()
    const user = users.find((item) => item?.id === request.session.userId)
    if (!user) {
      return response.json({ authenticated: false })
    }

    const { id, role, email } = user
    return response.json({
      authenticated: true,
      user: { id, role, email },
    })
  } catch (error) {
    return next(error)
  }
})

// ===============================================================
// 9. POST API – VYTVÁRANIE, PRIHLÁSENIE A ODOSIELANIE FORMULÁROV
// ==============================================================

// Registrácia nového používateľa
app.post('/api/auth/register', async (request, response, next) => {
  try {
    const { name, email, password } = request.body ?? {}
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : ''

    if (
      typeof name !== 'string' ||
      !name.trim() ||
      name.trim().length > 100 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) ||
      normalizedEmail.length > 254 ||
      typeof password !== 'string' ||
      password.length < 8 ||
      password.length > 128
    ) {
      return response.status(400).json({
        message: 'Skontroluj meno, email a heslo s minimálne 8 znakmi.',
      })
    }

    const users = await readUsers()
    if (
      users.some(
        (user) =>
          typeof user?.email === 'string' && user.email.trim().toLowerCase() === normalizedEmail,
      )
    ) {
      return response.status(409).json({ message: 'Tento email už má vytvorený účet.' })
    }

    const nameParts = name.trim().split(/\s+/)
    const user = {
      id: getNextId(users),
      role: 'user',
      meno: nameParts.shift(),
      priezvisko: nameParts.join(' '),
      email: normalizedEmail,
      passwordHash: await hashPassword(password),
      favourites: [],
    }

    users.push(user)
    await writeUsers(users)
    await createUserSession(request, user, false)

    return response.status(201).json({
      id: user.id,
      role: user.role,
      email: user.email,
    })
  } catch (error) {
    return next(error)
  }
})

// Prihlásenie používateľa
app.post('/api/auth/login', async (request, response, next) => {
  try {
    const { email, password, rememberMe } = request.body ?? {}

    if (
      typeof email !== 'string' ||
      !email.trim() ||
      email.length > 254 ||
      typeof password !== 'string' ||
      !password ||
      password.length > 128
    ) {
      return response.status(400).json({ message: 'Skontroluj vyplnenie formulára.' })
    }

    const users = await readUsers()
    const normalizedEmail = email.trim().toLowerCase()

    const user = users.find(
      (entry) =>
        entry &&
        typeof entry.email === 'string' &&
        entry.email.trim().toLowerCase() === normalizedEmail,
    )

    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      return response.status(401).json({
        message: 'Nesprávne prihlasovacie údaje.',
      })
    }

    if (user.role !== 'admin' && user.role !== 'user') {
      throw new Error('Používateľ má neplatnú rolu.')
    }

    await createUserSession(request, user, rememberMe === true || rememberMe === 'true')

    return response.status(200).json({
      id: user.id,
      role: user.role,
      email: user.email,
    })
  } catch (error) {
    return next(error)
  }
})

// Prepnutie session iba do zatvorenia prehliadača
app.post('/api/auth/session-only', requireAuth, (request, response, next) => {
  request.session.cookie.maxAge = null
  request.session.save((error) => {
    if (error) {
      return next(error)
    }

    return response.status(204).end()
  })
})

// Odhlásenie používateľa
app.post('/api/auth/logout', (request, response, next) => {
  request.session.destroy((error) => {
    if (error) {
      return next(error)
    }

    response.clearCookie('connect.sid', {
      path: '/',
      httpOnly: true,
      sameSite: 'lax',
      secure: isProduction,
    })

    return response.json({
      message: 'Úspešne odhlásený.',
    })
  })
})

// Pridanie akcie do obľúbených
app.post('/api/favorites/:eventId', requireAuth, async (request, response, next) => {
  try {
    const eventId = Number(request.params.eventId)
    if (!Number.isInteger(eventId) || eventId < 1) {
      return response.status(400).json({ message: 'ID akcie nie je platné.' })
    }

    const events = await readEvents()
    if (!events.some((event) => event?.id === eventId)) {
      return response.status(404).json({ message: 'Akcia neexistuje.' })
    }

    const users = await readUsers()
    const user = users.find((item) => item?.id === request.user.id)
    if (!user) {
      return response.status(401).json({ message: 'Používateľ neexistuje.' })
    }

    if (user.favourites === undefined) {
      user.favourites = []
    }
    if (
      !Array.isArray(user.favourites) ||
      !user.favourites.every((id) => Number.isInteger(id) && id > 0)
    ) {
      throw new Error('Zoznam obľúbených akcií má neplatný formát.')
    }

    if (!user.favourites.includes(eventId)) {
      user.favourites.push(eventId)
    }

    await writeUsers(users)
    return response.json({ favourites: user.favourites })
  } catch (error) {
    return next(error)
  }
})

// Odoslanie kontaktného formulára do formular.json
app.post('/api/contact', async (request, response, next) => {
  try {
    const { name, email, phone, subject, message, consent } = request.body ?? {}

    if (
      typeof name !== 'string' ||
      !name.trim() ||
      typeof email !== 'string' ||
      !email.trim() ||
      typeof subject !== 'string' ||
      !subject.trim() ||
      typeof message !== 'string' ||
      !message.trim() ||
      consent !== true
    ) {
      return response.status(400).json({ message: 'Skontroluj vyplnenie formulára a súhlas.' })
    }

    const submissions = JSON.parse(await readFile(contactFile, 'utf8'))
    if (!Array.isArray(submissions)) {
      throw new Error('Súbor formular.json musí obsahovať JSON pole.')
    }

    submissions.push({
      id: getNextId(submissions),
      name: name.trim(),
      email: email.trim(),
      phone: typeof phone === 'string' ? phone.trim() : '',
      subject: subject.trim(),
      message: message.trim(),
      consent,
      submittedAt: new Date().toISOString(),
    })

    await writeFile(contactFile, JSON.stringify(submissions, null, 2), 'utf8')
    return response.status(201).json({ message: 'Správa bola úspešne uložená.' })
  } catch (error) {
    return next(error)
  }
})

// Nahlásenie chyby do NahlasenieChyby.json
app.post('/api/report', async (request, response, next) => {
  try {
    const { nadpis, subject, description } = request.body ?? {}
    const reportTitle = typeof nadpis === 'string' ? nadpis.trim() : ''

    if (
      typeof subject !== 'string' ||
      !subject.trim() ||
      typeof description !== 'string' ||
      !description.trim()
    ) {
      return response.status(400).json({ message: 'Skontroluj vyplnenie formulára.' })
    }

    const reports = JSON.parse(await readFile(reportFile, 'utf8'))
    if (!Array.isArray(reports)) {
      throw new Error('Súbor NahlasenieChyby.json musí obsahovať JSON pole.')
    }

    reports.push({
      id: getNextId(reports),
      nadpis: reportTitle || subject.trim(),
      subject: subject.trim(),
      description: description.trim(),
      submittedAt: new Date().toISOString(),
    })

    await writeFile(reportFile, JSON.stringify(reports, null, 2), 'utf8')
    return response.status(201).json({ message: 'Správa bola úspešne uložená.' })
  } catch (error) {
    return next(error)
  }
})

// Zaznamenanie chyby z frontendu do ClientError.json (max. posledných 200)
app.post('/api/client-error', async (request, response, next) => {
  try {
    const { message, stack, route, source } = request.body ?? {}

    if (typeof message !== 'string' || !message.trim()) {
      return response.status(400).json({ message: 'Chýba popis chyby.' })
    }

    let errors = []
    try {
      const savedErrors = JSON.parse(await readFile(clientErrorsFile, 'utf8'))
      if (Array.isArray(savedErrors)) errors = savedErrors
    } catch (error) {
      if (error.code !== 'ENOENT' && !(error instanceof SyntaxError)) throw error
    }

    errors.push({
      timestamp: new Date().toISOString(),
      message: message.trim().slice(0, 500),
      stack: typeof stack === 'string' ? stack.slice(0, 3000) : '',
      route: typeof route === 'string' ? route.slice(0, 250) : '',
      source: typeof source === 'string' ? source.slice(0, 80) : '',
    })

    await writeFile(clientErrorsFile, JSON.stringify(errors.slice(-200), null, 2), 'utf8')
    return response.status(202).json({ message: 'Chyba bola zaznamenaná.' })
  } catch (error) {
    return next(error)
  }
})

// ========================================
// 10. DELETE API – POUŽÍVATEĽSKÉ MAZANIE
// ========================================

// Odobranie akcie z obľúbených
app.delete('/api/favorites/:eventId', requireAuth, async (request, response, next) => {
  try {
    const eventId = Number(request.params.eventId)
    if (!Number.isInteger(eventId) || eventId < 1) {
      return response.status(400).json({ message: 'ID akcie nie je platné.' })
    }

    const users = await readUsers()
    const user = users.find((item) => item?.id === request.user.id)
    if (!user) {
      return response.status(401).json({ message: 'Používateľ neexistuje.' })
    }

    if (user.favourites === undefined) {
      user.favourites = []
    }
    if (
      !Array.isArray(user.favourites) ||
      !user.favourites.every((id) => Number.isInteger(id) && id > 0)
    ) {
      throw new Error('Zoznam obľúbených akcií má neplatný formát.')
    }

    user.favourites = user.favourites.filter((favoriteId) => favoriteId !== eventId)

    await writeUsers(users)
    return response.json({ favourites: user.favourites })
  } catch (error) {
    return next(error)
  }
})

// ====================================================
// 11. ADMIN API (vyžaduje prihlásenie + rolu "admin")
// ====================================================

// Dôležité: tento middleware musí stáť pred všetkými /api/admin/* routami
app.use('/api/admin', requireAuth, requireAdmin)


// Overí, či má aktuálna session platné admin oprávnenia
app.get('/api/admin/verify', (request, response) => {
  const user = request.user || request.session?.user

  if (!user) {
    return response.status(401).json({
      authorized: false,
      message: 'Používateľ nie je prihlásený.',
    })
  }

  if (user.role !== 'admin') {
    return response.status(403).json({
      authorized: false,
      message: 'Nemáte administrátorské oprávnenia.',
    })
  }

  return response.json({
    authorized: true,
    user: {
      id: user.id,
      role: user.role,
      email: user.email,
    },
  })
})
app.put('/api/admin/settings', async (request, response, next) => {
  try {
    const phone = typeof request.body?.phone === 'string' ? request.body.phone.trim() : ''
    const email = typeof request.body?.email === 'string' ? request.body.email.trim() : ''
    if (!phone || phone.length > 40 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      return response.status(400).json({ message: 'Zadajte platný telefón a e-mail.' })
    }
    const settings = { phone, email }
    await writeSettings(settings)
    return response.json(settings)
  } catch (error) {
    return next(error)
  }
})


// Pridanie novej akcie
app.post('/api/admin/events', async (request, response, next) => {
  try {
    const result = normalizeEventInput(request.body)
    if (result.error) {
      return response.status(400).json({ message: result.error })
    }

    const events = await readEvents()
    const newEvent = { id: getNextId(events), ...result.event }
    events.push(newEvent)
    await writeEvents(events)
    return response.status(201).json({ ...newEvent, image: toPublicImageSrc(newEvent.image) })
  } catch (error) {
    return next(error)
  }
})

// Úprava existujúcej akcie
app.put('/api/admin/events/:eventId', async (request, response, next) => {
  try {
    const eventId = Number(request.params.eventId)
    if (!Number.isSafeInteger(eventId) || eventId < 1) {
      return response.status(400).json({ message: 'ID akcie nie je platné.' })
    }

    const result = normalizeEventInput(request.body)
    if (result.error) {
      return response.status(400).json({ message: result.error })
    }

    const events = await readEvents()
    const eventIndex = events.findIndex((event) => event?.id === eventId)
    if (eventIndex === -1) {
      return response.status(404).json({ message: 'Akcia neexistuje.' })
    }

    const updatedEvent = { id: eventId, ...result.event }
    events[eventIndex] = updatedEvent
    await writeEvents(events)
    return response.json({ ...updatedEvent, image: toPublicImageSrc(updatedEvent.image) })
  } catch (error) {
    return next(error)
  }
})

// Pridanie fotografie do existujúcej alebo novej kolekcie
app.post('/api/admin/galeria', (request, response, next) => {
  uploadGalleryImage.single('imageFile')(request, response, async (uploadError) => {
    if (uploadError) {
      const message =
        uploadError.code === 'LIMIT_FILE_SIZE'
          ? 'Obrázok je príliš veľký (max. 10 MB).'
          : uploadError.message || 'Chyba pri nahrávaní obrázka.'
      return response.status(400).json({ message })
    }

    const cleanupUploadedFile = async () => {
      if (request.file?.path) {
        await unlink(request.file.path).catch(() => {})
      }
    }

    try {
      const collection = String(request.body?.collection ?? '').trim()
      const title = String(request.body?.title ?? '').trim()
      const description = String(request.body?.description ?? '').trim()
      const year = Number(request.body?.year)
      const month = Number(request.body?.month)
      const manualSrc = String(request.body?.src ?? '').trim()
      const src = request.file
        ? `IMG/OptimalizovaneFotografie/${request.file.filename}`
        : normalizeStoredImageSrc(manualSrc)

      if (!collection || !title) {
        await cleanupUploadedFile()
        return response.status(400).json({ message: 'Názov kolekcie a fotografie sú povinné.' })
      }
      if (!Number.isInteger(year) || year < 2000 || year > 2100) {
        await cleanupUploadedFile()
        return response.status(400).json({ message: 'Rok musí byť celé číslo od 2000 do 2100.' })
      }
      if (!Number.isInteger(month) || month < 1 || month > 12) {
        await cleanupUploadedFile()
        return response.status(400).json({ message: 'Mesiac musí byť celé číslo od 1 do 12.' })
      }
      if (!src || (!request.file && !isValidImageSrc(src))) {
        await cleanupUploadedFile()
        return response.status(400).json({
          message: 'Vyberte súbor obrázka alebo zadajte platnú URL / cestu začínajúcu na /.',
        })
      }

      const gallery = await readGallery()
      const newPhoto = { src, title, description }
      const collectionIndex = gallery.findIndex((entry) =>
        entry.collection.trim().toLowerCase() === collection.toLowerCase() &&
        Number(entry.year) === year && Number(entry.month) === month,
      )
      let targetEntry = collectionIndex !== -1 ? gallery[collectionIndex] : null
      const isNewCollection = !targetEntry

      if (targetEntry) {
        if (!Array.isArray(targetEntry.photos)) {
          targetEntry.photos = []
        }
        targetEntry.photos.push(newPhoto)
      } else {
        targetEntry = {
          id: getNextGalleryId(gallery),
          collection,
          year,
          month,
          photos: [newPhoto],
        }
        gallery.push(targetEntry)
      }

      await writeGallery(gallery)
      return response.status(201).json({
        entry: targetEntry,
        photo: { ...newPhoto, src: toPublicImageSrc(newPhoto.src) },
        createdCollection: isNewCollection,
      })
    } catch (error) {
      await cleanupUploadedFile()
      return next(error)
    }
  })
})

// --- ADMIN: PUT (úprava / nahradenie) ---

// Úprava fotografie (texty, nový súbor / URL alebo presun do inej kolekcie)
app.put('/api/admin/galeria/photo', (request, response, next) => {
  uploadGalleryImage.single('imageFile')(request, response, async (uploadError) => {
    if (uploadError) {
      const message =
        uploadError.code === 'LIMIT_FILE_SIZE'
          ? 'Obrázok je príliš veľký (max. 10 MB).'
          : uploadError.message || 'Chyba pri nahrávaní obrázka.'
      return response.status(400).json({ message })
    }

    const cleanupUploadedFile = async () => {
      if (request.file?.path) {
        await unlink(request.file.path).catch(() => {})
      }
    }

    try {
      const originalCollectionId = Number(request.body?.originalCollectionId)
      const originalSrc = normalizeStoredImageSrc(String(request.body?.originalSrc ?? '').trim())

      const collection = String(request.body?.collection ?? '').trim()
      const title = String(request.body?.title ?? '').trim()
      const description = String(request.body?.description ?? '').trim()
      const year = Number(request.body?.year)
      const month = Number(request.body?.month)
      const manualSrc = String(request.body?.src ?? '').trim()
      const newSrc = request.file
        ? `IMG/OptimalizovaneFotografie/${request.file.filename}`
        : normalizeStoredImageSrc(manualSrc)

      if (!Number.isSafeInteger(originalCollectionId) || originalCollectionId < 1 || !originalSrc || !collection || !title) {
        await cleanupUploadedFile()
        return response.status(400).json({ message: 'Chýbajú povinné údaje fotografie.' })
      }
      if (
        !Number.isInteger(year) ||
        year < 2000 ||
        year > 2100 ||
        !Number.isInteger(month) ||
        month < 1 ||
        month > 12
      ) {
        await cleanupUploadedFile()
        return response.status(400).json({ message: 'Neplatný rok alebo mesiac.' })
      }
      if (!newSrc || (!request.file && !isValidImageSrc(newSrc))) {
        await cleanupUploadedFile()
        return response.status(400).json({
          message: 'Vyberte súbor obrázka alebo zadajte platnú URL / cestu začínajúcu na /.',
        })
      }

      const gallery = await readGallery()
      const originalCollectionIndex = findCollectionIndex(gallery, originalCollectionId)
      if (originalCollectionIndex === -1) {
        await cleanupUploadedFile()
        return response.status(404).json({ message: 'Pôvodná kolekcia neexistuje.' })
      }

      const originalEntry = gallery[originalCollectionIndex]
      const originalPhotoIndex = Array.isArray(originalEntry.photos)
        ? originalEntry.photos.findIndex((photo) => photo?.src === originalSrc)
        : -1
      if (originalPhotoIndex === -1) {
        await cleanupUploadedFile()
        return response.status(404).json({ message: 'Pôvodná fotografia neexistuje.' })
      }

      const updatedPhoto = { src: newSrc, title, description }
      const isSameCollection =
        originalEntry.collection.trim().toLowerCase() === collection.toLowerCase() &&
        Number(originalEntry.year) === year &&
        Number(originalEntry.month) === month

      let targetEntry
      if (isSameCollection) {
        originalEntry.photos[originalPhotoIndex] = updatedPhoto
        targetEntry = originalEntry
      } else {
        originalEntry.photos.splice(originalPhotoIndex, 1)
        if (originalEntry.photos.length === 0) {
          gallery.splice(originalCollectionIndex, 1)
        }

        const targetIndex = gallery.findIndex((entry) =>
          entry.collection.trim().toLowerCase() === collection.toLowerCase() &&
          Number(entry.year) === year && Number(entry.month) === month,
        )
        if (targetIndex !== -1) {
          targetEntry = gallery[targetIndex]
          targetEntry.photos.push(updatedPhoto)
        } else {
          targetEntry = { id: getNextGalleryId(gallery), collection, year, month, photos: [updatedPhoto] }
          gallery.push(targetEntry)
        }
      }

      await writeGallery(gallery)
      if (originalSrc !== newSrc) {
        await deleteUnusedImageFile(originalSrc, gallery)
      }

      return response.json({ entry: targetEntry, photo: { ...updatedPhoto, src: toPublicImageSrc(updatedPhoto.src) } })
    } catch (error) {
      await cleanupUploadedFile()
      return next(error)
    }
  })
})

// Úprava kolekcie (premenovanie / zmena dátumu; pri zhode s existujúcou sa zlúčia)
app.put('/api/admin/galeria/collection', async (request, response, next) => {
  try {
    const originalCollectionId = Number(request.body?.originalCollectionId)
    const collection = String(request.body?.collection ?? '').trim()
    const year = Number(request.body?.year)
    const month = Number(request.body?.month)

    if (!Number.isSafeInteger(originalCollectionId) || originalCollectionId < 1 || !collection) {
      return response.status(400).json({ message: 'Názov kolekcie je povinný.' })
    }
    if (
      !Number.isInteger(year) ||
      year < 2000 ||
      year > 2100 ||
      !Number.isInteger(month) ||
      month < 1 ||
      month > 12
    ) {
      return response.status(400).json({ message: 'Neplatný rok alebo mesiac.' })
    }

    const gallery = await readGallery()
    const originalIndex = findCollectionIndex(gallery, originalCollectionId)
    if (originalIndex === -1) {
      return response.status(404).json({ message: 'Kolekcia neexistuje.' })
    }

    const targetIndex = gallery.findIndex((entry) =>
      entry.collection.trim().toLowerCase() === collection.toLowerCase() &&
      Number(entry.year) === year && Number(entry.month) === month,
    )
    let resultEntry
    let merged = false

    if (targetIndex !== -1 && targetIndex !== originalIndex) {
      gallery[targetIndex].photos.push(...gallery[originalIndex].photos)
      resultEntry = gallery[targetIndex]
      gallery.splice(originalIndex, 1)
      merged = true
    } else {
      gallery[originalIndex].collection = collection
      gallery[originalIndex].year = year
      gallery[originalIndex].month = month
      resultEntry = gallery[originalIndex]
    }

    await writeGallery(gallery)
    return response.json({ entry: resultEntry, merged })
  } catch (error) {
    return next(error)
  }
})


// Odstránenie akcie
app.delete('/api/admin/events/:eventId', async (request, response, next) => {
  try {
    const eventId = Number(request.params.eventId)
    if (!Number.isSafeInteger(eventId) || eventId < 1) {
      return response.status(400).json({ message: 'ID akcie nie je platné.' })
    }

    const events = await readEvents()
    if (!events.some((event) => event?.id === eventId)) {
      return response.status(404).json({ message: 'Akcia neexistuje.' })
    }

    await writeEvents(events.filter((event) => event.id !== eventId))
    return response.status(204).end()
  } catch (error) {
    return next(error)
  }
})

// Odstránenie jednej fotky (ak bola posledná v kolekcii, odstráni sa aj kolekcia)
app.delete('/api/admin/galeria/photo', async (request, response, next) => {
  try {
    const { collectionId } = request.body ?? {}
    const src = normalizeStoredImageSrc(String(request.body?.src ?? ''))
    if (!Number.isSafeInteger(Number(collectionId)) || Number(collectionId) < 1 || !src) {
      return response.status(400).json({ message: 'Chýbajú údaje o fotografii.' })
    }

    const gallery = await readGallery()
    const collectionIndex = findCollectionIndex(gallery, collectionId)
    if (collectionIndex === -1) {
      return response.status(404).json({ message: 'Kolekcia neexistuje.' })
    }

    const entry = gallery[collectionIndex]
    const photoIndex = Array.isArray(entry.photos)
      ? entry.photos.findIndex((photo) => photo?.src === src)
      : -1
    if (photoIndex === -1) {
      return response.status(404).json({ message: 'Fotografia v kolekcii neexistuje.' })
    }

    const [removedPhoto] = entry.photos.splice(photoIndex, 1)
    let collectionDeleted = false
    if (entry.photos.length === 0) {
      gallery.splice(collectionIndex, 1)
      collectionDeleted = true
    }

    await writeGallery(gallery)
    await deleteUnusedImageFile(removedPhoto.src, gallery)

    return response.json({ collectionDeleted })
  } catch (error) {
    return next(error)
  }
})

// Odstránenie celej kolekcie aj so všetkými jej fotkami
app.delete('/api/admin/galeria/collection', async (request, response, next) => {
  try {
    const { collectionId } = request.body ?? {}
    if (!Number.isSafeInteger(Number(collectionId)) || Number(collectionId) < 1) {
      return response.status(400).json({ message: 'ID kolekcie nie je platné.' })
    }

    const gallery = await readGallery()
    const collectionIndex = findCollectionIndex(gallery, collectionId)
    if (collectionIndex === -1) {
      return response.status(404).json({ message: 'Kolekcia neexistuje.' })
    }

    const [removedCollection] = gallery.splice(collectionIndex, 1)
    const removedSrcs = Array.isArray(removedCollection.photos)
      ? removedCollection.photos.map((photo) => photo?.src).filter(Boolean)
      : []

    await writeGallery(gallery)

    for (const src of new Set(removedSrcs)) {
      await deleteUnusedImageFile(src, gallery)
    }

    return response.json({ deletedPhotosCount: removedSrcs.length })
  } catch (error) {
    return next(error)
  }
})

// ==============================================
// 12. GLOBÁLNE SPRACOVANIE CHÝB A ŠTART SERVERA
// ==============================================

app.use((request, response, next) => {
  if (request.method === 'GET' && !request.path.startsWith('/api/')) {
    return response.sendFile(path.join(frontendDir, 'index.html'))
  }

  return next()
})

app.use((error, _request, response, _next) => {
  console.error(error)
  response.status(500).json({ message: 'Server nedokázal spracovať požiadavku.' })
})

await mkdir(uploadDirPath, { recursive: true })
await mkdir(optimizedImagesDirPath, { recursive: true })
await migrateLegacyPasswords()

app.listen(port, () => {
  console.log(`Backend API beží na http://localhost:${port}`)
})
