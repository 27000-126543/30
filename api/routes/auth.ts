import { Router, type Request, type Response } from 'express'
import { services } from '../data/db.js'

const router = Router()

router.post('/login', async (req: Request, res: Response): Promise<void> => {
  const { email, password, role } = req.body
  const user = services.login(email, password, role)
  if (user) {
    const { password: _, ...safe } = user
    res.json({ success: true, data: { token: 'mock-jwt-' + user.id, user: safe } })
  } else {
    res.status(401).json({ success: false, error: '邮箱、密码或角色不匹配' })
  }
})

router.post('/logout', async (_req: Request, res: Response): Promise<void> => {
  res.json({ success: true })
})

export default router
