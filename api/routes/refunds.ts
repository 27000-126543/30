import { Router, type Request, type Response } from 'express'
import { db, services } from '../data/db.js'

const router = Router()

router.get('/', async (req: Request, res: Response): Promise<void> => {
  const { status } = req.query
  const list = services.getRefundRequests(status as string)
  const withDetail = list.map(r => ({
    ...r,
    user: db.users.find(u => u.id === r.userId),
    course: services.getCourseById(r.courseId)
  }))
  res.json({ success: true, data: withDetail })
})

router.post('/apply', async (req: Request, res: Response): Promise<void> => {
  const { enrollmentId, reason } = req.body
  const result = services.applyRefund(enrollmentId, reason || '')
  if (!result) { res.status(400).json({ success: false, error: '申请失败' }); return }
  res.json({ success: true, data: result })
})

router.post('/:id/review', async (req: Request, res: Response): Promise<void> => {
  const { reviewerId, approved } = req.body
  const result = services.reviewRefund(req.params.id, reviewerId, approved)
  if (!result) { res.status(404).json({ success: false, error: '申请不存在' }); return }
  res.json({ success: true, data: result })
})

export default router
