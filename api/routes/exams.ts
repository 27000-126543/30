import { Router, type Request, type Response } from 'express'
import { services } from '../data/db.js'

const router = Router()

router.post('/start', async (req: Request, res: Response): Promise<void> => {
  const { userId, courseId } = req.body
  const exam = services.createExam(userId, courseId)
  res.json({ success: true, data: exam })
})

router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  const exam = services.getExam(req.params.id)
  if (!exam) { res.status(404).json({ success: false, error: '考试不存在' }); return }
  res.json({ success: true, data: exam })
})

router.get('/user/:userId', async (req: Request, res: Response): Promise<void> => {
  const exams = services.getExamsByUser(req.params.userId)
  const withCourses = exams.map(e => ({ ...e, course: services.getCourseById(e.courseId) }))
  res.json({ success: true, data: withCourses })
})

router.post('/:id/submit', async (req: Request, res: Response): Promise<void> => {
  const { userAnswers } = req.body
  const result = services.submitExam(req.params.id, userAnswers)
  if (!result) { res.status(404).json({ success: false, error: '考试不存在' }); return }
  res.json({ success: true, data: result })
})

router.get('/certificates/:userId', async (req: Request, res: Response): Promise<void> => {
  const certs = services.getCertificatesByUser(req.params.userId)
  const withCourses = certs.map(c => ({ ...c, course: services.getCourseById(c.courseId) }))
  res.json({ success: true, data: withCourses })
})

export default router
