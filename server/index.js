import express from 'express'
import session from 'express-session'
import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { promisify } from 'node:util'

const app = express()
const port = Number(process.env.PORT || 3001)
const scrypt = promisify(scryptCallback)
const dataFile = new URL('./storage/formular.json', import.meta.url)
const reportFile = new URL('./storage/NahlasenieChyby.json', import.meta.url)
const usersFile = new URL('./storage/uzivatelia.json', import.meta.url)
const eventsFile = new URL('./storage/akcie.json', import.meta.url)
const isProduction = process.env.NODE_ENV === 'production'
const clientErrorsFile = new URL('./storage/ClientError.json', import.meta.url)

if (isProduction && !process.env.SESSION_SECRET) {
  throw new Error('V produkcii musí byť nastavená premenná SESSION_SECRET.')
}

async function readUsers() {
  const users = JSON.parse(await readFile(usersFile, 'utf8'))
  if (!Array.isArray(users)) {
    throw new Error('Súbor uzivatelia.json musí obsahovať JSON pole.')
  }

  return users
}

async function readEvents() {
  const events = JSON.parse(await readFile(eventsFile, 'utf8'))
  if (!Array.isArray(events)) {
    throw new Error('Súbor akcie.json musí obsahovať JSON pole.')
  }

  return events
}

async function writeUsers(users) {
  await writeFile(usersFile, JSON.stringify(users, null, 2), 'utf8')
}

async function writeEvents(events) {
  await writeFile(eventsFile, JSON.stringify(events, null, 2), 'utf8')
}

function getNextId(items) {
  const highestId = items.reduce((highest, item) => {
    return Number.isInteger(item?.id) ? Math.max(highest, item.id) : highest
  }, 0)

  return highestId + 1
}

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

app.use(express.json())

app.use(
  session({
    secret: process.env.SESSION_SECRET || 'local-development-session-secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax',
    },
  }),
)

// Routa na administraciu, vyzaduje prihlasenie a rolu admina
app.use('/api/admin', requireAuth, requireAdmin)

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

//api na ziskanie udajov z trasy.json
app.get('/api/trasy', async (_request, response, next) => {
  try {
    const trasy = JSON.parse(
      await readFile(new URL('./storage/trasy.json', import.meta.url), 'utf8'),
    )
    if (!Array.isArray(trasy)) {
      throw new Error('Súbor trasy.json musí obsahovať JSON pole.')
    }

    return response.json(trasy)
  } catch (error) {
    return next(error)
  }
})

//api na ziskanie udajov z galerie.json
app.get('/api/galeria', async (_request, response, next) => {
  try {
    const gallery = JSON.parse(
      await readFile(new URL('./storage/galeria.json', import.meta.url), 'utf8'),
    )
    if (!Array.isArray(gallery)) {
      throw new Error('Súbor galeria.json musí obsahovať JSON pole.')
    }

    return response.json(gallery)
  } catch (error) {
    return next(error)
  }
})

// api na ziskanie zoznamu akcii zo suboru akcie.json
app.get('/api/events', async (_request, response, next) => {
  try {
    return response.json(await readEvents())
  } catch (error) {
    return next(error)
  }
})

// API pre obľúbené akcie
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

// POST 

app.post('/api/admin/events', async (request, response, next) => {
  try {
    const input = request.body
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
      return response.status(400).json({ message: 'Názov, kategória a platný dátum sú povinné.' })
    }

    const optionalFields = [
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
    if (
      optionalFields.some((field) => input[field] !== undefined && typeof input[field] !== 'string')
    ) {
      return response.status(400).json({ message: 'Údaje akcie majú neplatný formát.' })
    }

    const [year, month, day] = dateInput.split('-')
    const monthLabels = [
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
    const events = await readEvents()
    const newEvent = {
      id: getNextId(events),
      date: `${Number(day)}.${Number(month)}.${year}`,
      month: monthLabels[Number(month) - 1],
      title: input.title.trim(),
      category: input.category.trim(),
      ...Object.fromEntries(optionalFields.map((field) => [field, input[field]?.trim() || ''])),
    }

    events.push(newEvent)
    await writeEvents(events)
    return response.status(201).json(newEvent)
  } catch (error) {
    return next(error)
  }
})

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

// api pre formular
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

    const submissions = JSON.parse(await readFile(dataFile, 'utf8'))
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

    await writeFile(dataFile, JSON.stringify(submissions, null, 2), 'utf8')
    return response.status(201).json({ message: 'Správa bola úspešne uložená.' })
  } catch (error) {
    return next(error)
  }
})

//api pre report Nahlasenie chyby a nasledne ulozenie do suboru report.json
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
      throw new Error('Súbor report.json musí obsahovať JSON pole.')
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

app.post('/api/client-error', async (request, response, next) => {
  try {
    const { message, stack, route, source } = request.body ?? {}

    if (typeof message !== 'string' || !message.trim()) {
      return response.status(400).json({ message: 'Chýba popis chyby.' })
    }

    const errors = JSON.parse(await readFile(clientErrorsFile, 'utf8'))
    if (!Array.isArray(errors)) {
      throw new Error('ClientErrors.json musí obsahovať JSON pole.')
    }

    errors.push({
      timestamp: new Date().toISOString(),
      message: message.trim().slice(0, 500),
      stack: typeof stack === 'string' ? stack.slice(0, 3000) : '',
      route: typeof route === 'string' ? route.slice(0, 250) : '',
      source: typeof source === 'string' ? source.slice(0, 80) : '',
    })

    await writeFile(
      clientErrorsFile,
      JSON.stringify(errors.slice(-200), null, 2),
      'utf8',
    )

    return response.status(202).json({ message: 'Chyba bola zaznamenaná.' })
  } catch (error) {
    return next(error)
  }
})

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

//api na overenie ci je uzivatel už prihlasenyu 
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

app.use((error, _request, response, _next) => {
  console.error(error)
  response.status(500).json({ message: 'Server nedokázal spracovať požiadavku.' })
})

await migrateLegacyPasswords()

app.listen(port, () => {
  console.log(`Backend API beží na http://localhost:${port}`)
})
