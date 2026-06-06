import {
  users, courses, enrollments, studyPlans, wrongQuestions,
  exams, certificates, refundRequests, commissions, commissionSetting,
  financeReports, messages, courseStats
} from './mockData';
import type {
  User, Course, Enrollment, StudyPlan, WrongQuestion, Exam,
  Certificate, RefundRequest, Commission, CommissionSetting,
  FinanceReport, Message, CourseStats, Question
} from '../../shared/types';

const uid = (p = 'id') => `${p}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export const db = {
  users: [...users] as User[],
  courses: [...courses] as Course[],
  enrollments: [...enrollments] as Enrollment[],
  studyPlans: [...studyPlans] as StudyPlan[],
  wrongQuestions: [...wrongQuestions] as WrongQuestion[],
  exams: [...exams] as Exam[],
  certificates: [...certificates] as Certificate[],
  refundRequests: [...refundRequests] as RefundRequest[],
  commissions: [...commissions] as Commission[],
  commissionSetting: { ...commissionSetting } as CommissionSetting,
  financeReports: [...financeReports] as FinanceReport[],
  messages: [...messages] as Message[],
  courseStats: [...courseStats] as CourseStats[],
};

export const services = {
  uid,

  login(email: string, password: string, role: string) {
    return db.users.find(u => u.email === email && u.password === password && u.role === role);
  },

  getCoursesByInstructor(instructorId: string) {
    return db.courses.filter(c => c.instructorId === instructorId);
  },

  getPublishedCourses() {
    return db.courses.filter(c => c.status === 'published');
  },

  getCourseById(id: string) {
    return db.courses.find(c => c.id === id);
  },

  createCourse(course: Omit<Course, 'id'>) {
    const newCourse = { ...course, id: uid('c') };
    db.courses.push(newCourse);
    return newCourse;
  },

  updateCourse(id: string, data: Partial<Course>) {
    const idx = db.courses.findIndex(c => c.id === id);
    if (idx >= 0) {
      db.courses[idx] = { ...db.courses[idx], ...data };
      return db.courses[idx];
    }
    return null;
  },

  recommendCourses(courseId: string) {
    const target = db.courses.find(c => c.id === courseId);
    if (!target) return [];
    return db.courses.filter(c => {
      if (c.id === courseId || c.status !== 'published') return false;
      const commonKws = target.keywords.filter(k => c.keywords.includes(k));
      return commonKws.length > 0 || target.relatedCourseIds.includes(c.id);
    });
  },

  getEnrollmentsByUser(userId: string) {
    return db.enrollments.filter(e => e.userId === userId);
  },

  getEnrollmentById(id: string) {
    return db.enrollments.find(e => e.id === id);
  },

  enrollCourse(userId: string, courseId: string) {
    const course = this.getCourseById(courseId);
    if (!course) return null;
    if (db.enrollments.some(e => e.userId === userId && e.courseId === courseId && e.status !== 'refunded')) {
      return db.enrollments.find(e => e.userId === userId && e.courseId === courseId)!;
    }
    const planId = uid('sp');
    const enrollment: Enrollment = {
      id: uid('e'),
      userId, courseId,
      enrolledAt: new Date().toISOString(),
      progress: 0,
      completedChapters: [],
      studyPlanId: planId,
      status: 'studying',
      chapterScores: {}
    };
    db.enrollments.push(enrollment);
    this.generateStudyPlan(planId, enrollment.id, course);
    this.pushMessage(userId, 'enrollment', '报名成功通知', `恭喜您成功报名《${course.title}》课程，请合理安排学习时间！`, enrollment.id);
    const rate = db.commissionSetting.categoryRates[course.category] || db.commissionSetting.defaultRate;
    db.commissions.push({
      id: uid('cm'),
      referrerId: course.instructorId,
      enrollmentId: enrollment.id,
      courseId,
      amount: +(course.price * rate).toFixed(2),
      rate,
      month: new Date().toISOString().slice(0, 7),
      status: 'pending',
      createdAt: new Date().toISOString()
    });
    return enrollment;
  },

  generateStudyPlan(planId: string, enrollmentId: string, course: Course) {
    const weeksPerChapter = course.difficulty === 'beginner' ? 1 : course.difficulty === 'intermediate' ? 0.5 : 0.4;
    const totalWeeks = Math.max(1, Math.ceil(course.chapters.length * weeksPerChapter));
    const perWeek = Math.ceil(course.chapters.length / totalWeeks);
    const weeklyTasks = [];
    for (let w = 0; w < totalWeeks; w++) {
      const start = w * perWeek;
      const chs = course.chapters.slice(start, start + perWeek).map(c => c.id);
      if (!chs.length) break;
      weeklyTasks.push({
        week: w + 1,
        chapters: chs,
        deadline: new Date(Date.now() + (w + 1) * 7 * 86400000).toISOString(),
        assignmentDeadline: new Date(Date.now() + (w + 1) * 7 * 86400000 + 86400000).toISOString(),
        completed: false
      });
    }
    db.studyPlans.push({ id: planId, enrollmentId, weeklyTasks });
  },

  getStudyPlan(enrollmentId: string) {
    return db.studyPlans.find(s => s.enrollmentId === enrollmentId);
  },

  completeChapter(enrollmentId: string, chapterId: string, score: number, wrongAnswers: Array<{ qid: string; userAnswer: number[] }>) {
    const enrollment = db.enrollments.find(e => e.id === enrollmentId);
    if (!enrollment) return null;
    if (!enrollment.completedChapters.includes(chapterId)) {
      enrollment.completedChapters.push(chapterId);
    }
    enrollment.chapterScores[chapterId] = score;
    const course = this.getCourseById(enrollment.courseId)!;
    enrollment.progress = Math.round((enrollment.completedChapters.length / course.chapters.length) * 100);
    if (enrollment.progress === 100) enrollment.status = 'completed';
    wrongAnswers.forEach(wa => {
      db.wrongQuestions.push({
        id: uid('wq'),
        userId: enrollment.userId,
        questionId: wa.qid,
        chapterId,
        courseId: enrollment.courseId,
        userAnswer: wa.userAnswer,
        wrongAt: new Date().toISOString(),
        reviewed: false
      });
    });
    const ch = course.chapters.find(c => c.id === chapterId);
    this.pushMessage(enrollment.userId, 'quiz', '章节测验完成',
      `您已完成${ch?.title || '章节'}测验，得分：${score}分`, chapterId);
    return enrollment;
  },

  getWrongQuestions(userId: string) {
    return db.wrongQuestions.filter(w => w.userId === userId);
  },

  createExam(userId: string, courseId: string): Exam {
    const course = this.getCourseById(courseId)!;
    const allQuestions: Question[] = [];
    course.chapters.forEach(ch => allQuestions.push(...ch.quiz.questions));
    const shuffled = allQuestions.sort(() => Math.random() - 0.5).slice(0, 20);
    const exam: Exam = {
      id: uid('ex'),
      courseId, userId,
      questions: shuffled,
      duration: 60,
      startTime: new Date().toISOString(),
      userAnswers: {}
    };
    db.exams.push(exam);
    return exam;
  },

  submitExam(examId: string, userAnswers: Record<string, number[]>) {
    const exam = db.exams.find(e => e.id === examId);
    if (!exam) return null;
    exam.userAnswers = userAnswers;
    exam.endTime = new Date().toISOString();
    let correct = 0;
    exam.questions.forEach(q => {
      const ua = userAnswers[q.id] || [];
      if (ua.length === q.correctAnswer.length && ua.every(a => q.correctAnswer.includes(a))) {
        correct++;
      }
    });
    exam.score = Math.round((correct / exam.questions.length) * 100);
    exam.passed = exam.score >= 60;
    if (exam.passed) {
      const cert: Certificate = {
        id: uid('cert'),
        userId: exam.userId,
        courseId: exam.courseId,
        issuedAt: new Date().toISOString(),
        certificateNumber: `EDU-${new Date().getFullYear()}-${exam.courseId.toUpperCase().slice(-4)}-${Math.floor(Math.random() * 90000 + 10000)}`,
        score: exam.score
      };
      db.certificates.push(cert);
      exam.certificateId = cert.id;
      const course = this.getCourseById(exam.courseId);
      this.pushMessage(exam.userId, 'exam', '考试通过！',
        `恭喜您通过《${course?.title}》结业考试，成绩：${exam.score}分，证书已生成`, exam.id);
    } else {
      const course = this.getCourseById(exam.courseId);
      this.pushMessage(exam.userId, 'exam', '考试未通过',
        `很遗憾，《${course?.title}》结业考试成绩：${exam.score}分，未达到60分及格线，请重新学习后再考`, exam.id);
    }
    return exam;
  },

  getExam(id: string) {
    return db.exams.find(e => e.id === id);
  },

  getExamsByUser(userId: string) {
    return db.exams.filter(e => e.userId === userId);
  },

  getCertificatesByUser(userId: string) {
    return db.certificates.filter(c => c.userId === userId);
  },

  applyRefund(enrollmentId: string, reason: string) {
    const enrollment = db.enrollments.find(e => e.id === enrollmentId);
    if (!enrollment) return null;
    const course = this.getCourseById(enrollment.courseId)!;
    const learned = enrollment.completedChapters.length;
    const total = course.chapters.length;
    const ratio = 1 - (learned / total) * 0.8;
    const refundAmount = +(course.price * ratio).toFixed(2);
    const request: RefundRequest = {
      id: uid('rf'),
      enrollmentId,
      userId: enrollment.userId,
      courseId: enrollment.courseId,
      learnedChapters: learned,
      totalChapters: total,
      refundAmount,
      originalAmount: course.price,
      status: 'pending',
      requestedAt: new Date().toISOString(),
      reason
    };
    db.refundRequests.push(request);
    enrollment.status = 'refund_pending';
    this.pushMessage(enrollment.userId, 'refund', '退课申请已提交',
      `您的《${course.title}》退课申请已提交，预计退款 ¥${refundAmount.toFixed(2)}，请等待教务审核`, request.id);
    db.users.filter(u => u.role === 'academic').forEach(u => {
      this.pushMessage(u.id, 'refund', '新退课申请待审核',
        `学员申请退课《${course.title}》，请及时处理`, request.id);
    });
    return request;
  },

  getRefundRequests(status?: string) {
    if (status) return db.refundRequests.filter(r => r.status === status);
    return db.refundRequests;
  },

  reviewRefund(requestId: string, reviewerId: string, approved: boolean) {
    const req = db.refundRequests.find(r => r.id === requestId);
    if (!req) return null;
    req.status = approved ? 'approved' : 'rejected';
    req.reviewedAt = new Date().toISOString();
    req.reviewerId = reviewerId;
    const enrollment = db.enrollments.find(e => e.id === req.enrollmentId);
    const course = this.getCourseById(req.courseId);
    if (approved && enrollment) {
      enrollment.status = 'refunded';
    } else if (!approved && enrollment) {
      enrollment.status = 'studying';
    }
    this.pushMessage(req.userId, 'refund',
      approved ? '退课申请已通过' : '退课申请被拒绝',
      approved ? `《${course?.title}》退课审核通过，¥${req.refundAmount.toFixed(2)} 已退还`
              : `《${course?.title}》退课申请未通过，请继续学习`, requestId);
    return req;
  },

  getCommissionSetting() {
    return db.commissionSetting;
  },

  updateCommissionSetting(data: Partial<CommissionSetting>) {
    db.commissionSetting = { ...db.commissionSetting, ...data };
    return db.commissionSetting;
  },

  getCommissions(month?: string) {
    if (month) return db.commissions.filter(c => c.month === month);
    return db.commissions;
  },

  getFinanceReports() {
    return db.financeReports;
  },

  getCourseStats() {
    return db.courseStats;
  },

  pushMessage(userId: string, type: Message['type'], title: string, content: string, relatedId?: string) {
    const msg: Message = {
      id: uid('m'),
      userId, type, title, content,
      read: false,
      createdAt: new Date().toISOString(),
      relatedId
    };
    db.messages.unshift(msg);
    return msg;
  },

  getMessages(userId: string) {
    return db.messages.filter(m => m.userId === userId);
  },

  markMessageRead(id: string) {
    const msg = db.messages.find(m => m.id === id);
    if (msg) msg.read = true;
    return msg;
  },

  markAllMessagesRead(userId: string) {
    db.messages.filter(m => m.userId === userId).forEach(m => m.read = true);
  },

  getUnreadCount(userId: string) {
    return db.messages.filter(m => m.userId === userId && !m.read).length;
  }
};
