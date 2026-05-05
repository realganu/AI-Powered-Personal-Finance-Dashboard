const path = require('path')
const fs = require('fs/promises')
const crypto = require('crypto')
const express = require('express')
const cors = require('cors')
const morgan = require('morgan')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const OpenAI = require('openai')

require('dotenv').config()

const app = express()
const PORT = process.env.PORT || 4000
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me'
const OPENAI_API_KEY = process.env.OPENAI_API_KEY

const dataDir = path.join(__dirname, 'data')
const usersFile = path.join(dataDir, 'users.json')
const transactionsFile = path.join(dataDir, 'transactions.json')

const openaiClient = OPENAI_API_KEY ? new OpenAI({ apiKey: OPENAI_API_KEY }) : null

async function ensureFile(filePath) {
  try {
    await fs.access(filePath)
  } catch (error) {
    await fs.writeFile(filePath, '[]', 'utf-8')
  }
}

async function readJson(filePath) {
  const content = await fs.readFile(filePath, 'utf-8')
  try {
    return JSON.parse(content)
  } catch (error) {
    console.error(`Failed to parse JSON from ${filePath}:`, error.message)
    // Return empty array if file is corrupted
    return []
  }
}

async function writeJson(filePath, data) {
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8')
}

function toPublicUser(user) {
  const { passwordHash, ...rest } = user
  return rest
}

function signToken(user) {
  return jwt.sign({ sub: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' })
}

function requireAuth(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) {
    return res.status(401).json({ error: 'Missing authorization token' })
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET)
    req.user = payload
    return next()
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired token' })
  }
}

function normalizeTransaction(input) {
  return {
    id: input.id,
    userId: input.userId,
    type: input.type,
    amount: Number(input.amount),
    category: input.category,
    description: input.description || '',
    date: input.date,
    createdAt: input.createdAt,
    updatedAt: input.updatedAt || input.createdAt,
  }
}

function validateTransactionPayload(payload) {
  const { type, amount, category, date } = payload
  if (!['income', 'expense'].includes(type)) {
    return 'Type must be income or expense.'
  }
  if (Number.isNaN(Number(amount)) || Number(amount) <= 0) {
    return 'Amount must be a positive number.'
  }
  if (!category) {
    return 'Category is required.'
  }
  if (!date) {
    return 'Date is required.'
  }
  return null
}

function getInsightsFromTransactions(transactions) {
  const expenses = transactions.filter((tx) => tx.type === 'expense')
  if (!expenses.length) {
    return {
      title: 'Add more transactions',
      highlights: ['No expense data yet. Add a few transactions to unlock insights.'],
      suggestions: ['Track expenses daily for better trends.'],
    }
  }

  const now = new Date()
  const currentMonth = now.getMonth()
  const currentYear = now.getFullYear()

  const currentMonthExpenses = expenses.filter((tx) => {
    const date = new Date(tx.date)
    return date.getMonth() === currentMonth && date.getFullYear() === currentYear
  })

  const previousMonthDate = new Date(currentYear, currentMonth - 1, 1)
  const previousMonth = previousMonthDate.getMonth()
  const previousYear = previousMonthDate.getFullYear()
  const previousMonthExpenses = expenses.filter((tx) => {
    const date = new Date(tx.date)
    return date.getMonth() === previousMonth && date.getFullYear() === previousYear
  })

  const categoryTotals = currentMonthExpenses.reduce((acc, tx) => {
    acc[tx.category] = (acc[tx.category] || 0) + tx.amount
    return acc
  }, {})

  const topCategory = Object.keys(categoryTotals).sort(
    (a, b) => categoryTotals[b] - categoryTotals[a],
  )[0]

  const previousCategoryTotals = previousMonthExpenses.reduce((acc, tx) => {
    acc[tx.category] = (acc[tx.category] || 0) + tx.amount
    return acc
  }, {})

  const currentValue = categoryTotals[topCategory] || 0
  const previousValue = previousCategoryTotals[topCategory] || 0
  const change = previousValue === 0 ? null : ((currentValue - previousValue) / previousValue) * 100

  const highlights = [
    `Your highest expense category this month is ${topCategory}.`,
    change === null
      ? `You started spending on ${topCategory} this month.`
      : `You spent ${Math.abs(change).toFixed(0)}% ${change >= 0 ? 'more' : 'less'} on ${topCategory} this month.`,
  ]

  const suggestions = [
    `Set a weekly cap for ${topCategory} to keep it in check.`,
    'Try batching purchases to reduce impulse spending.',
  ]

  return {
    title: 'Spending insights',
    highlights,
    suggestions,
  }
}

async function generateInsights(transactions) {
  if (!openaiClient) {
    return getInsightsFromTransactions(transactions)
  }

  const summary = getInsightsFromTransactions(transactions)
  const prompt = `You are a personal finance coach. Provide concise insights and savings tips based on this data.
Title: ${summary.title}
Highlights: ${summary.highlights.join(' | ')}
Suggestions: ${summary.suggestions.join(' | ')}
Return JSON with keys: title, highlights (array), suggestions (array).`

  try {
    const response = await openaiClient.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'You are a concise personal finance assistant.' },
        { role: 'user', content: prompt },
      ],
      temperature: 0.4,
    })

    const content = response.choices?.[0]?.message?.content
    if (!content) {
      return summary
    }

    const parsed = JSON.parse(content)
    if (!parsed?.title || !Array.isArray(parsed?.highlights) || !Array.isArray(parsed?.suggestions)) {
      return summary
    }

    return parsed
  } catch (error) {
    console.error('OpenAI insight generation failed:', error.message)
    return getInsightsFromTransactions(transactions)
  }
}

app.use(cors({ origin: true }))
app.use(express.json({ limit: '1mb' }))
app.use(morgan('dev'))

// Error handling for malformed JSON
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON in request body.' })
  }
  return next(err)
})

app.get('/api/health', (_, res) => res.json({ ok: true }))

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body || {}
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required.' })
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' })
  }

  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' })
  }

  const users = await readJson(usersFile)
  const existing = users.find((user) => user.email.toLowerCase() === email.toLowerCase())
  if (existing) {
    return res.status(409).json({ error: 'Email already registered.' })
  }

  const passwordHash = await bcrypt.hash(password, 10)
  const user = {
    id: crypto.randomUUID(),
    name,
    email,
    passwordHash,
    createdAt: new Date().toISOString(),
  }

  users.push(user)
  await writeJson(usersFile, users)

  const token = signToken(user)
  return res.json({ token, user: toPublicUser(user) })
})

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body || {}
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' })
  }

  const users = await readJson(usersFile)
  const user = users.find((entry) => entry.email.toLowerCase() === email.toLowerCase())
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials.' })
  }

  const matches = await bcrypt.compare(password, user.passwordHash)
  if (!matches) {
    return res.status(401).json({ error: 'Invalid credentials.' })
  }

  const token = signToken(user)
  return res.json({ token, user: toPublicUser(user) })
})

app.get('/api/transactions', requireAuth, async (req, res) => {
  const { category, type, start, end, search } = req.query
  const transactions = await readJson(transactionsFile)
  const filtered = transactions
    .filter((tx) => tx.userId === req.user.sub)
    .filter((tx) => (category ? tx.category === category : true))
    .filter((tx) => (type ? tx.type === type : true))
    .filter((tx) => {
      if (!start && !end) return true
      const date = new Date(tx.date).getTime()
      const afterStart = start ? date >= new Date(start).getTime() : true
      const beforeEnd = end ? date <= new Date(end).getTime() : true
      return afterStart && beforeEnd
    })
    .filter((tx) => {
      if (!search) return true
      const term = String(search).toLowerCase()
      return (
        tx.description.toLowerCase().includes(term) ||
        tx.category.toLowerCase().includes(term)
      )
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  return res.json(filtered)
})

app.post('/api/transactions', requireAuth, async (req, res) => {
  const error = validateTransactionPayload(req.body || {})
  if (error) {
    return res.status(400).json({ error })
  }

  const transactions = await readJson(transactionsFile)
  const now = new Date().toISOString()
  const transaction = normalizeTransaction({
    id: crypto.randomUUID(),
    userId: req.user.sub,
    ...req.body,
    createdAt: now,
    updatedAt: now,
  })

  transactions.push(transaction)
  await writeJson(transactionsFile, transactions)
  return res.status(201).json(transaction)
})

app.put('/api/transactions/:id', requireAuth, async (req, res) => {
  const error = validateTransactionPayload(req.body || {})
  if (error) {
    return res.status(400).json({ error })
  }

  const transactions = await readJson(transactionsFile)
  const index = transactions.findIndex(
    (tx) => tx.id === req.params.id && tx.userId === req.user.sub,
  )

  if (index === -1) {
    return res.status(404).json({ error: 'Transaction not found.' })
  }

  const updated = normalizeTransaction({
    ...transactions[index],
    ...req.body,
    updatedAt: new Date().toISOString(),
  })
  transactions[index] = updated
  await writeJson(transactionsFile, transactions)
  return res.json(updated)
})

app.delete('/api/transactions/:id', requireAuth, async (req, res) => {
  const transactions = await readJson(transactionsFile)
  const index = transactions.findIndex(
    (tx) => tx.id === req.params.id && tx.userId === req.user.sub,
  )

  if (index === -1) {
    return res.status(404).json({ error: 'Transaction not found.' })
  }

  const [removed] = transactions.splice(index, 1)
  await writeJson(transactionsFile, transactions)
  return res.json(removed)
})

app.get('/api/insights', requireAuth, async (req, res) => {
  const transactions = await readJson(transactionsFile)
  const userTransactions = transactions.filter((tx) => tx.userId === req.user.sub)
  const insights = await generateInsights(userTransactions)
  return res.json(insights)
})

async function start() {
  await ensureFile(usersFile)
  await ensureFile(transactionsFile)
  app.listen(PORT, () => {
    console.log(`API running on http://localhost:${PORT}`)
  })
}

start().catch((error) => {
  console.error('Failed to start server:', error)
  process.exit(1)
})
