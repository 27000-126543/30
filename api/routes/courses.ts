import { Router, type Request, type Response } from 'express'
import { db, services } from '../data/db.js'
import type { Course } from '../../shared/types'

const router = Router()

router.get('/', async (req: Request, res: Response): Promise<void> => {
  const { instructorId, status, published } = req.query
  let courses = db.courses
  if (instructorId) courses = courses.filter(c => c.instructorId === instructorId)
  if (published === 'true') courses = courses.filter(c => c.status === 'published')
  if (status) courses = courses.filter(c => c.status === status)
  res.json({ success: true, data: courses })
})

router.get('/stats', async (_req: Request, res: Response): Promise<void> => {
  res.json({ success: true, data: services.getCourseStats() })
})

router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  const course = services.getCourseById(req.params.id)
  if (!course) { res.status(404).json({ success: false, error: '课程不存在' }); return }
  res.json({ success: true, data: course })
})

router.get('/:id/recommend', async (req: Request, res: Response): Promise<void> => {
  res.json({ success: true, data: services.recommendCourses(req.params.id) })
})

router.post('/', async (req: Request, res: Response): Promise<void> => {
  const course = services.createCourse(req.body as Omit<Course, 'id'>)
  res.json({ success: true, data: course })
})

router.put('/:id', async (req: Request, res: Response): Promise<void> => {
  const course = services.updateCourse(req.params.id, req.body as Partial<Course>)
  if (!course) { res.status(404).json({ success: false, error: '课程不存在' }); return }
  res.json({ success: true, data: course })
})

export default router
