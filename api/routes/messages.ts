import { Router, type Request, type Response } from 'express'
import { services } from '../data/db.js'

const router = Router()

router.get('/:userId', async (req: Request, res: Response): Promise<void> => {
  res.json({ success: true, data: services.getMessages(req.params.userId) })
})

router.get('/:userId/unread-count', async (req: Request, res: Response): Promise<void> => {
  res.json({ success: true, data: services.getUnreadCount(req.params.userId) })
})

router.post('/:id/read', async (req: Request, res: Response): Promise<void> => {
  res.json({ success: true, data: services.markMessageRead(req.params.id) })
})

router.post('/:userId/read-all', async (req: Request, res: Response): Promise<void> => {
  services.markAllMessagesRead(req.params.userId)
  res.json({ success: true })
})

export default router
