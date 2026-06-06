import { Router, type Request, type Response } from 'express'
import { db } from '../data/db.js'

const router = Router()

router.get('/', async (_req: Request, res: Response): Promise<void> => {
  const safe = db.users.map(({ password, ...rest }) => rest)
  res.json({ success: true, data: safe })
})

export default router
