import { Router, type Request, type Response } from 'express'
import { services } from '../data/db.js'

const router = Router()

router.get('/', async (req: Request, res: Response): Promise<void> => {
  const { userId } = req.query
  if (!userId) { res.status(400).json({ success: false, error: '缺少 userId' }); return }
  const enrollments = services.getEnrollmentsByUser(userId as string)
  const withCourses = enrollments.map(e => ({
    ...e,
    course: services.getCourseById(e.courseId),
    studyPlan: services.getStudyPlan(e.id)
  }))
  res.json({ success: true, data: withCourses })
})

router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  const e = services.getEnrollmentById(req.params.id)
  if (!e) { res.status(404).json({ success: false, error: '报名记录不存在' }); return }
  res.json({ success: true, data: { ...e, course: services.getCourseById(e.courseId), studyPlan: services.getStudyPlan(e.id) } })
})

router.get('/:id/study-plan', async (req: Request, res: Response): Promise<void> => {
  const plan = services.getStudyPlan(req.params.id)
  res.json({ success: true, data: plan })
})

router.post('/', async (req: Request, res: Response): Promise<void> => {
  const { userId, courseId } = req.body
  const enrollment = services.enrollCourse(userId, courseId)
  if (!enrollment) { res.status(400).json({ success: false, error: '报名失败' }); return }
  res.json({ success: true, data: enrollment })
})

router.post('/:id/complete-chapter', async (req: Request, res: Response): Promise<void> => {
  const { chapterId, score, wrongAnswers } = req.body
  const result = services.completeChapter(req.params.id, chapterId, score, wrongAnswers || [])
  res.json({ success: true, data: result })
})

router.get('/wrong-questions/:userId', async (req: Request, res: Response): Promise<void> => {
  const wqs = services.getWrongQuestions(req.params.userId)
  const withDetail = wqs.map(w => {
    const course = services.getCourseById(w.courseId)
    const chapter = course?.chapters.find(c => c.id === w.chapterId)
    const question = chapter?.quiz.questions.find(q => q.id === w.questionId)
    return { ...w, courseTitle: course?.title, chapterTitle: chapter?.title, question }
  })
  res.json({ success: true, data: withDetail })
})

export default router
