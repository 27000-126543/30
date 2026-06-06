import express, { type Request, type Response, type NextFunction } from 'express'
import cors from 'cors'
import path from 'path'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import authRoutes from './routes/auth.js'
import coursesRoutes from './routes/courses.js'
import enrollmentsRoutes from './routes/enrollments.js'
import examsRoutes from './routes/exams.js'
import refundsRoutes from './routes/refunds.js'
import commissionsRoutes from './routes/commissions.js'
import financeRoutes from './routes/finance.js'
import messagesRoutes from './routes/messages.js'
import usersRoutes from './routes/users.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config()

const app: express.Application = express()

app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

app.use('/api/auth', authRoutes)
app.use('/api/courses', coursesRoutes)
app.use('/api/enrollments', enrollmentsRoutes)
app.use('/api/exams', examsRoutes)
app.use('/api/refunds', refundsRoutes)
app.use('/api/commissions', commissionsRoutes)
app.use('/api/finance', financeRoutes)
app.use('/api/messages', messagesRoutes)
app.use('/api/users', usersRoutes)

app.use('/api/health', (_req: Request, res: Response): void => {
  res.status(200).json({ success: true, message: 'ok' })
})

app.use((error: Error, req: Request, res: Response, _next: NextFunction) => {
  console.error('API Error:', error)
  res.status(500).json({ success: false, error: 'Server internal error: ' + error.message })
})

app.use((_req: Request, res: Response) => {
  res.status(404).json({ success: false, error: 'API not found' })
})

export default app
