import express from 'express'
import session from 'express-session'
import { readFile, writeFile } from 'node:fs/promises'

const app = express()
const port = Number(process.env.PORT || 3001)
const dataFile = new URL('./storage/formular.json', import.meta.url)
const reportFile = new URL('./storage/NahlasenieChyby.json', import.meta.url)
const usersFile = new URL('./storage/uzivatelia.json', import.meta.url)
const eventsFile = new URL('./storage/akcie.json', import.meta.url)
const isProduction = process.env.NODE_ENV === 'production'

if (isProduction && !process.env.SESSION_SECRET) {
  throw new Error('V produkcii musí byť nastavená premenná SESSION_SECRET.')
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

//api na ziskanie udajov z trasy.json
app.get('/api/trasy', async (_request, response, next) => {
  try {
    const trasy = JSON.parse(await readFile(new URL('./storage/trasy.json', import.meta.url), 'utf8'))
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
    const gallery = JSON.parse(await readFile(new URL('./storage/galeria.json', import.meta.url), 'utf8'))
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
    const events = JSON.parse(await readFile(eventsFile, 'utf8'))
    if (!Array.isArray(events)) {
      throw new Error('Súbor akcie.json musí obsahovať JSON pole.')
    }

    return response.json(events)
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

    const ID = 0


    submissions.push({
      id: ID + 1,
      name: name.trim(),
      email: email.trim(),
      phone: typeof phone === 'string' ? phone.trim() : '',
      subject: subject.trim(),
      message: message.trim(),
      consent,
      submittedAt: new Date().toISOString()
    })

    await writeFile(dataFile, JSON.stringify(submissions, null, 2), 'utf8')
    return response.status(201).json({ message: 'Správa bola úspešne uložená.' })
    console.log('Správa bola úspešne uložená vo formular.json.')
  } catch (error) {
    return next(error)
  }
})

//api pre report Nahlasenie chyby a nasledne ulozenie do suboru report.json
app.post('/api/report', async (request, response, next) => {
  try {
    const { nadpis, subject, description } = request.body ?? {}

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

    const reportID =
      reports.reduce((maxId, report) => {
        const id = Number.isInteger(report?.id) ? report.id : 0
        return Math.max(maxId, id)
      }, 0) + 1

    reports.push({
      id: reportID + 1,
      nadpis: nadpis.trim(),
      subject: subject.trim(),
      description: description.trim(),
      submittedAt: new Date().toISOString()
    })

    await writeFile(reportFile, JSON.stringify(reports, null, 2), 'utf8')
    return response.status(201).json({ message: 'Správa bola úspešne uložená.' })
    console.log('Správa bola úspešne uložená vo report.json.')
  } catch (error) {
    return next(error)
  }
})

// API pre prihlasovanie používateľov
app.post('/api/auth/login', async (request, response, next) => {
  try {
    const { email, password } = request.body ?? {}

    if (
      typeof email !== 'string' ||
      !email.trim() ||
      typeof password !== 'string' ||
      !password
    ) {
      return response.status(400).json({
        message: 'Skontroluj vyplnenie formulára.',
      })
    }

    const users = JSON.parse(await readFile(usersFile, 'utf8'))

    if (!Array.isArray(users)) {
      throw new Error('Súbor uzivatelia.json musí obsahovať JSON pole.')
    }

    const normalizedEmail = email.trim().toLowerCase()

    const user = users.find(
      (entry) =>
        entry &&
        typeof entry.email === 'string' &&
        entry.email.trim().toLowerCase() === normalizedEmail
    )

    if (!user || user.heslo !== password) {
      return response.status(401).json({
        message: 'Nesprávne prihlasovacie údaje.',
      })
    }

    if (user.role !== 'admin' && user.role !== 'user') {
      throw new Error('Používateľ má neplatnú rolu.')
    }

    // Vytvorenie novej session
    await new Promise((resolve, reject) => {
      request.session.regenerate((error) => {
        if (error) reject(error)
        else resolve()
      })
    })

    request.session.cookie.maxAge =
      request.body.rememberMe === 'true' ? 30 * 24 * 60 * 60 * 1000 : null
    request.session.userId = user.id

    // Počkáme na uloženie session
    await new Promise((resolve, reject) => {
      request.session.save((error) => {
        if (error) reject(error)
        else resolve()
      })
    })

    return response.status(200).json({
      id: user.id,
      role: user.role,
    })
  } catch (error) {
    return next(error)
  }
})

// api pre zistenie, ci je pouzivatel prihlaseny a ziskanie jeho udajov
app.get('/api/auth/me', async (request, response, next) => {
  try {
    if (!request.session.userId) {
      return response.status(401).json({
        message: 'Používateľ nie je prihlásený.',
      })
    }

    const users = JSON.parse(await readFile(usersFile, 'utf8'))

    const user = users.find(
      (entry) => entry.id === request.session.userId
    )

    if (!user) {
      return response.status(401).json({
        message: 'Používateľ neexistuje.',
      })
    }

    return response.json({
      id: user.id,
      role: user.role,
    })
  } catch (error) {
    return next(error)
  }
})

app.post('/api/auth/session-only', (request, response, next) => {
  if (!request.session.userId) {
    return response.status(204).end()
  }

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

app.listen(port, () => {
  console.log(`Backend API beží na http://localhost:${port}`)
})