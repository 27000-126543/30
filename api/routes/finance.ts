import { Router, type Request, type Response } from 'express'
import { db, services } from '../data/db.js'

const router = Router()

router.get('/reports', async (_req: Request, res: Response): Promise<void> => {
  res.json({ success: true, data: services.getFinanceReports() })
})

router.get('/overview', async (_req: Request, res: Response): Promise<void> => {
  const reports = services.getFinanceReports()
  const latest = reports[0]
  res.json({
    success: true,
    data: {
      latest,
      allCourses: db.courses.filter(c => c.status === 'published').length,
      totalUsers: db.users.filter(u => u.role === 'student').length,
      commissions: services.getCommissions()
    }
  })
})

export default router
