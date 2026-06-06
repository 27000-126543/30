import { Router, type Request, type Response } from 'express'
import { db, services } from '../data/db.js'

const router = Router()

router.get('/setting', async (_req: Request, res: Response): Promise<void> => {
  res.json({ success: true, data: services.getCommissionSetting() })
})

router.put('/setting', async (req: Request, res: Response): Promise<void> => {
  const setting = services.updateCommissionSetting(req.body)
  res.json({ success: true, data: setting })
})

router.get('/', async (req: Request, res: Response): Promise<void> => {
  const { month } = req.query
  const list = services.getCommissions(month as string)
  const withDetail = list.map(c => ({
    ...c,
    referrer: db.users.find(u => u.id === c.referrerId),
    course: services.getCourseById(c.courseId)
  }))
  res.json({ success: true, data: withDetail })
})

export default router
