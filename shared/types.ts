export type UserRole = 'instructor' | 'student' | 'academic' | 'finance' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  avatar: string;
}

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';
export type CourseStatus = 'draft' | 'published';

export interface KnowledgeNode {
  id: string;
  label: string;
  x: number;
  y: number;
  color: string;
  relatedIds: string[];
}

export interface Question {
  id: string;
  type: 'single' | 'multiple' | 'judge';
  content: string;
  options: string[];
  correctAnswer: number[];
  explanation: string;
}

export interface Quiz {
  questions: Question[];
  passingScore: number;
}

export interface Chapter {
  id: string;
  title: string;
  videoUrl: string;
  duration: number;
  order: number;
  quiz: Quiz;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  coverImage: string;
  instructorId: string;
  keywords: string[];
  difficulty: Difficulty;
  price: number;
  chapters: Chapter[];
  status: CourseStatus;
  publishTime: string;
  relatedCourseIds: string[];
  knowledgeGraph: KnowledgeNode[];
  category: string;
}

export interface WeeklyTask {
  week: number;
  chapters: string[];
  deadline: string;
  assignmentDeadline: string;
  completed: boolean;
}

export interface StudyPlan {
  id: string;
  enrollmentId: string;
  weeklyTasks: WeeklyTask[];
}

export type EnrollmentStatus = 'studying' | 'completed' | 'refunded' | 'refund_pending';

export interface Enrollment {
  id: string;
  userId: string;
  courseId: string;
  enrolledAt: string;
  progress: number;
  completedChapters: string[];
  studyPlanId: string;
  status: EnrollmentStatus;
  chapterScores: Record<string, number>;
}

export interface WrongQuestion {
  id: string;
  userId: string;
  questionId: string;
  chapterId: string;
  courseId: string;
  userAnswer: number[];
  wrongAt: string;
  reviewed: boolean;
}

export interface Exam {
  id: string;
  courseId: string;
  userId: string;
  questions: Question[];
  duration: number;
  startTime: string;
  endTime?: string;
  score?: number;
  passed?: boolean;
  certificateId?: string;
  userAnswers?: Record<string, number[]>;
}

export interface Certificate {
  id: string;
  userId: string;
  courseId: string;
  issuedAt: string;
  certificateNumber: string;
  score: number;
}

export type RefundStatus = 'pending' | 'approved' | 'rejected';

export interface RefundRequest {
  id: string;
  enrollmentId: string;
  userId: string;
  courseId: string;
  learnedChapters: number;
  totalChapters: number;
  refundAmount: number;
  originalAmount: number;
  status: RefundStatus;
  requestedAt: string;
  reviewedAt?: string;
  reviewerId?: string;
  reason?: string;
}

export type CommissionStatus = 'pending' | 'settled';

export interface Commission {
  id: string;
  referrerId: string;
  enrollmentId: string;
  courseId: string;
  amount: number;
  rate: number;
  month: string;
  status: CommissionStatus;
  createdAt: string;
}

export interface CommissionSetting {
  defaultRate: number;
  categoryRates: Record<string, number>;
}

export interface CourseFinanceReport {
  courseId: string;
  courseTitle: string;
  revenue: number;
  enrollments: number;
  refunds: number;
  refundRate: number;
}

export interface FinanceReport {
  month: string;
  totalRevenue: number;
  totalEnrollments: number;
  totalRefunds: number;
  refundRate: number;
  courseReports: CourseFinanceReport[];
}

export type MessageType = 'enrollment' | 'quiz' | 'exam' | 'refund' | 'commission' | 'system';

export interface Message {
  id: string;
  userId: string;
  type: MessageType;
  title: string;
  content: string;
  read: boolean;
  createdAt: string;
  relatedId?: string;
}

export interface CourseStats {
  courseId: string;
  courseTitle: string;
  totalEnrollments: number;
  completionRate: number;
  avgScore: number;
  refundRate: number;
}
