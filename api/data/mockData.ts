import type {
  User, Course, Enrollment, StudyPlan, WrongQuestion, Exam,
  Certificate, RefundRequest, Commission, CommissionSetting,
  FinanceReport, Message, CourseStats, Chapter, Question
} from '../../shared/types';

const genQuestions = (prefix: string, count: number): Question[] => {
  const templates = [
    { type: 'single' as const, base: '以下关于' + prefix + '的说法，正确的是？', opts: ['选项A：正确答案', '选项B：错误说法', '选项C：无关内容', '选项D：混淆答案'], correct: [0] },
    { type: 'single' as const, base: prefix + '的核心原理是什么？', opts: ['选项A：正确原理描述', '选项B：错误描述', '选项C：无关概念', '选项D：模糊表述'], correct: [0] },
    { type: 'multiple' as const, base: prefix + '包含以下哪些关键要素？（多选）', opts: ['要素A：正确', '要素B：正确', '要素C：正确', '要素D：错误'], correct: [0, 1, 2] },
    { type: 'judge' as const, base: prefix + '是本课程的重点内容。', opts: ['正确', '错误'], correct: [0] },
    { type: 'single' as const, base: '在实际应用中，' + prefix + '的最佳实践是？', opts: ['方案A：推荐做法', '方案B：不推荐', '方案C：过时做法', '方案D：错误做法'], correct: [0] },
  ];
  return templates.slice(0, count).map((t, i) => ({
    id: `q-${prefix}-${i}`,
    type: t.type,
    content: t.base,
    options: t.opts,
    correctAnswer: t.correct,
    explanation: `本题解析：${prefix} 相关知识点详解。正确答案为选项 ${t.correct.map(c => String.fromCharCode(65 + c)).join('、')}。`
  }));
};

const genChapters = (courseId: string, titles: string[]): Chapter[] => {
  return titles.map((t, i) => ({
    id: `ch-${courseId}-${i}`,
    title: t,
    videoUrl: `https://example.com/videos/${courseId}/${i}.mp4`,
    duration: 45 + Math.floor(Math.random() * 30),
    order: i,
    quiz: {
      questions: genQuestions(`${courseId}-${i}`, 3),
      passingScore: 60
    }
  }));
};

export const users: User[] = [
  { id: 'u-inst-1', name: '张明远', email: 'zhang@edu.com', password: '123456', role: 'instructor', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=zhang' },
  { id: 'u-stu-1', name: '李思琪', email: 'li@edu.com', password: '123456', role: 'student', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=li' },
  { id: 'u-acad-1', name: '王教务', email: 'wang@edu.com', password: '123456', role: 'academic', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=wang' },
  { id: 'u-fin-1', name: '赵财务', email: 'zhao@edu.com', password: '123456', role: 'finance', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=zhao' },
  { id: 'u-admin-1', name: '孙管理', email: 'sun@edu.com', password: '123456', role: 'admin', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sun' },
];

export const courses: Course[] = [
  {
    id: 'c-001',
    title: '前端工程化实战：React + TypeScript 全栈开发',
    description: '从零到一掌握现代前端工程化体系，深入理解 React 18 新特性、TypeScript 类型体操、Vite 构建优化、代码质量保障、自动化测试与 CI/CD 全流程。',
    coverImage: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&h=500&fit=crop',
    instructorId: 'u-inst-1',
    keywords: ['React', 'TypeScript', '前端', '工程化', 'Vite', 'Webpack', 'Node.js'],
    difficulty: 'intermediate',
    price: 599,
    category: '前端开发',
    status: 'published',
    publishTime: '2026-03-15',
    relatedCourseIds: ['c-002', 'c-003'],
    chapters: genChapters('c-001', [
      '第1章：现代前端工程化体系概览',
      '第2章：TypeScript 类型系统深入',
      '第3章：React 18 核心原理与新特性',
      '第4章：Vite 构建原理与性能优化',
      '第5章：代码质量与规范化工程',
      '第6章：自动化测试与质量门禁',
      '第7章：CI/CD 与持续部署',
      '第8章：综合实战：企业级脚手架开发',
    ]),
    knowledgeGraph: [
      { id: 'kg-1', label: '前端工程化', x: 400, y: 200, color: '#ff6b35', relatedIds: ['kg-2', 'kg-3', 'kg-4'] },
      { id: 'kg-2', label: 'TypeScript', x: 200, y: 100, color: '#3178c6', relatedIds: ['kg-1', 'kg-5'] },
      { id: 'kg-3', label: 'React 18', x: 600, y: 100, color: '#61dafb', relatedIds: ['kg-1', 'kg-5'] },
      { id: 'kg-4', label: '构建工具', x: 400, y: 350, color: '#10b981', relatedIds: ['kg-1', 'kg-6'] },
      { id: 'kg-5', label: '组件化开发', x: 400, y: 50, color: '#f59e0b', relatedIds: ['kg-2', 'kg-3'] },
      { id: 'kg-6', label: 'Vite', x: 250, y: 400, color: '#a855f7', relatedIds: ['kg-4'] },
      { id: 'kg-7', label: 'Webpack', x: 550, y: 400, color: '#8b5cf6', relatedIds: ['kg-4'] },
    ]
  },
  {
    id: 'c-002',
    title: 'Node.js 后端开发：从 Express 到微服务架构',
    description: '全面掌握 Node.js 服务端开发，涵盖 Express 框架、数据库设计、RESTful API、认证鉴权、微服务拆分与分布式系统设计。',
    coverImage: 'https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=800&h=500&fit=crop',
    instructorId: 'u-inst-1',
    keywords: ['Node.js', 'Express', '后端', '微服务', 'MongoDB', 'Redis', 'API'],
    difficulty: 'intermediate',
    price: 499,
    category: '后端开发',
    status: 'published',
    publishTime: '2026-02-20',
    relatedCourseIds: ['c-001', 'c-004'],
    chapters: genChapters('c-002', [
      '第1章：Node.js 运行时与异步模型',
      '第2章：Express 框架核心',
      '第3章：数据库设计与 ORM',
      '第4章：RESTful API 设计规范',
      '第5章：JWT 认证与权限控制',
      '第6章：微服务架构设计',
      '第7章：消息队列与异步处理',
    ]),
    knowledgeGraph: [
      { id: 'nkg-1', label: 'Node.js', x: 400, y: 200, color: '#3c873a', relatedIds: ['nkg-2', 'nkg-3'] },
      { id: 'nkg-2', label: 'Express', x: 200, y: 120, color: '#000', relatedIds: ['nkg-1', 'nkg-4'] },
      { id: 'nkg-3', label: '微服务', x: 600, y: 120, color: '#ff6b35', relatedIds: ['nkg-1', 'nkg-5'] },
      { id: 'nkg-4', label: '中间件', x: 150, y: 300, color: '#10b981', relatedIds: ['nkg-2'] },
      { id: 'nkg-5', label: 'Docker', x: 650, y: 300, color: '#2496ed', relatedIds: ['nkg-3'] },
    ]
  },
  {
    id: 'c-003',
    title: '算法与数据结构：面试高频题精讲',
    description: '系统梳理算法面试核心知识点，100+ 高频题目精讲，覆盖数组、链表、树、图、动态规划、回溯算法等必考内容。',
    coverImage: 'https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=800&h=500&fit=crop',
    instructorId: 'u-inst-1',
    keywords: ['算法', '数据结构', '面试', 'LeetCode', '动态规划', '二叉树'],
    difficulty: 'advanced',
    price: 699,
    category: '计算机基础',
    status: 'published',
    publishTime: '2026-01-10',
    relatedCourseIds: ['c-001'],
    chapters: genChapters('c-003', [
      '第1章：复杂度分析与数组双指针',
      '第2章：链表操作技巧',
      '第3章：栈与队列应用',
      '第4章：二叉树与递归',
      '第5章：动态规划入门到精通',
      '第6章：回溯与搜索算法',
      '第7章：图论基础',
      '第8章：排序与二分查找',
    ]),
    knowledgeGraph: []
  },
  {
    id: 'c-004',
    title: '数据库原理与 MySQL 实战优化',
    description: '深入理解关系型数据库原理，掌握 MySQL 索引优化、SQL 调优、事务隔离、主从复制与分库分表实战。',
    coverImage: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800&h=500&fit=crop',
    instructorId: 'u-inst-1',
    keywords: ['MySQL', '数据库', 'SQL', '索引', '性能优化', '事务'],
    difficulty: 'intermediate',
    price: 459,
    category: '数据库',
    status: 'published',
    publishTime: '2026-04-01',
    relatedCourseIds: ['c-002'],
    chapters: genChapters('c-004', [
      '第1章：关系型数据库原理',
      '第2章：SQL 语法精通',
      '第3章：索引原理与优化',
      '第4章：事务与锁机制',
      '第5章：查询优化实战',
      '第6章：主从复制与高可用',
    ]),
    knowledgeGraph: []
  },
  {
    id: 'c-005',
    title: 'Python 数据分析入门到精通',
    description: '零基础学习 Python 数据分析，掌握 NumPy、Pandas、Matplotlib 工具链，完成真实商业数据分析项目。',
    coverImage: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&h=500&fit=crop',
    instructorId: 'u-inst-1',
    keywords: ['Python', '数据分析', 'Pandas', 'NumPy', '可视化', '机器学习'],
    difficulty: 'beginner',
    price: 399,
    category: '数据科学',
    status: 'published',
    publishTime: '2026-04-15',
    relatedCourseIds: ['c-006'],
    chapters: genChapters('c-005', [
      '第1章：Python 基础语法',
      '第2章：NumPy 数值计算',
      '第3章：Pandas 数据处理',
      '第4章：Matplotlib 数据可视化',
      '第5章：数据清洗实战',
      '第6章：商业数据分析项目',
    ]),
    knowledgeGraph: []
  },
  {
    id: 'c-006',
    title: '机器学习基础：sklearn 入门实战',
    description: '系统学习机器学习经典算法，使用 sklearn 完成分类、回归、聚类任务，构建机器学习项目全流程。',
    coverImage: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=800&h=500&fit=crop',
    instructorId: 'u-inst-1',
    keywords: ['机器学习', 'sklearn', 'Python', '深度学习', 'AI', '神经网络'],
    difficulty: 'intermediate',
    price: 599,
    category: '人工智能',
    status: 'published',
    publishTime: '2026-05-01',
    relatedCourseIds: ['c-005'],
    chapters: genChapters('c-006', [
      '第1章：机器学习概述',
      '第2章：线性回归与逻辑回归',
      '第3章：决策树与随机森林',
      '第4章：SVM 与核方法',
      '第5章：聚类算法',
      '第6章：模型评估与调优',
    ]),
    knowledgeGraph: []
  },
  {
    id: 'c-007',
    title: '产品经理必修课：从需求到上线',
    description: '产品经理完整工作方法论，涵盖用户研究、需求分析、原型设计、PRD 撰写、项目管理与数据分析。',
    coverImage: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=800&h=500&fit=crop',
    instructorId: 'u-inst-1',
    keywords: ['产品经理', 'PM', '需求分析', '原型', 'PRD', '项目管理'],
    difficulty: 'beginner',
    price: 349,
    category: '产品运营',
    status: 'draft',
    publishTime: '',
    relatedCourseIds: [],
    chapters: genChapters('c-007', [
      '第1章：产品经理角色认知',
      '第2章：用户研究方法论',
      '第3章：需求分析与优先级',
      '第4章：Axure 原型设计',
      '第5章：PRD 文档撰写',
    ]),
    knowledgeGraph: []
  },
  {
    id: 'c-008',
    title: 'UI/UX 设计：Figma 零基础到精通',
    description: '系统学习 UI/UX 设计理念，掌握 Figma 工具操作，完成移动端 APP 与 Web 端完整设计项目。',
    coverImage: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&h=500&fit=crop',
    instructorId: 'u-inst-1',
    keywords: ['UI设计', 'UX', 'Figma', '视觉设计', '交互设计', '设计系统'],
    difficulty: 'beginner',
    price: 389,
    category: '设计',
    status: 'published',
    publishTime: '2026-03-28',
    relatedCourseIds: ['c-007'],
    chapters: genChapters('c-008', [
      '第1章：设计基础与色彩理论',
      '第2章：Figma 工具精通',
      '第3章：组件化与设计系统',
      '第4章：交互原型制作',
      '第5章：完整 App 设计项目',
    ]),
    knowledgeGraph: []
  },
];

const now = new Date();
const daysAgo = (d: number) => new Date(now.getTime() - d * 86400000).toISOString();

export const enrollments: Enrollment[] = [
  {
    id: 'e-001',
    userId: 'u-stu-1',
    courseId: 'c-001',
    enrolledAt: daysAgo(30),
    progress: 62,
    completedChapters: ['ch-c-001-0', 'ch-c-001-1', 'ch-c-001-2', 'ch-c-001-3', 'ch-c-001-4'],
    studyPlanId: 'sp-001',
    status: 'studying',
    chapterScores: { 'ch-c-001-0': 85, 'ch-c-001-1': 78, 'ch-c-001-2': 92, 'ch-c-001-3': 88, 'ch-c-001-4': 70 }
  },
  {
    id: 'e-002',
    userId: 'u-stu-1',
    courseId: 'c-003',
    enrolledAt: daysAgo(60),
    progress: 100,
    completedChapters: courses.find(c => c.id === 'c-003')!.chapters.map(ch => ch.id),
    studyPlanId: 'sp-002',
    status: 'completed',
    chapterScores: {
      'ch-c-003-0': 90, 'ch-c-003-1': 85, 'ch-c-003-2': 78, 'ch-c-003-3': 88,
      'ch-c-003-4': 92, 'ch-c-003-5': 80, 'ch-c-003-6': 85, 'ch-c-003-7': 90
    }
  },
  {
    id: 'e-003',
    userId: 'u-stu-1',
    courseId: 'c-005',
    enrolledAt: daysAgo(15),
    progress: 20,
    completedChapters: ['ch-c-005-0'],
    studyPlanId: 'sp-003',
    status: 'studying',
    chapterScores: { 'ch-c-005-0': 95 }
  },
  {
    id: 'e-004',
    userId: 'u-stu-1',
    courseId: 'c-008',
    enrolledAt: daysAgo(45),
    progress: 40,
    completedChapters: ['ch-c-008-0', 'ch-c-008-1'],
    studyPlanId: 'sp-004',
    status: 'studying',
    chapterScores: { 'ch-c-008-0': 88, 'ch-c-008-1': 82 }
  },
];

export const studyPlans: StudyPlan[] = [
  {
    id: 'sp-001',
    enrollmentId: 'e-001',
    weeklyTasks: [
      { week: 1, chapters: ['ch-c-001-0', 'ch-c-001-1'], deadline: daysAgo(23), assignmentDeadline: daysAgo(22), completed: true },
      { week: 2, chapters: ['ch-c-001-2', 'ch-c-001-3'], deadline: daysAgo(16), assignmentDeadline: daysAgo(15), completed: true },
      { week: 3, chapters: ['ch-c-001-4'], deadline: daysAgo(9), assignmentDeadline: daysAgo(8), completed: true },
      { week: 4, chapters: ['ch-c-001-5', 'ch-c-001-6'], deadline: new Date(now.getTime() + 2 * 86400000).toISOString(), assignmentDeadline: new Date(now.getTime() + 3 * 86400000).toISOString(), completed: false },
      { week: 5, chapters: ['ch-c-001-7'], deadline: new Date(now.getTime() + 9 * 86400000).toISOString(), assignmentDeadline: new Date(now.getTime() + 10 * 86400000).toISOString(), completed: false },
    ]
  },
  {
    id: 'sp-002',
    enrollmentId: 'e-002',
    weeklyTasks: courses.find(c => c.id === 'c-003')!.chapters.map((_, i) => ({
      week: Math.floor(i / 2) + 1,
      chapters: [courses.find(c => c.id === 'c-003')!.chapters[i].id],
      deadline: daysAgo(50 - i * 5),
      assignmentDeadline: daysAgo(49 - i * 5),
      completed: true
    }))
  },
  {
    id: 'sp-003',
    enrollmentId: 'e-003',
    weeklyTasks: [
      { week: 1, chapters: ['ch-c-005-0'], deadline: daysAgo(8), assignmentDeadline: daysAgo(7), completed: true },
      { week: 2, chapters: ['ch-c-005-1', 'ch-c-005-2'], deadline: new Date(now.getTime() + 5 * 86400000).toISOString(), assignmentDeadline: new Date(now.getTime() + 6 * 86400000).toISOString(), completed: false },
      { week: 3, chapters: ['ch-c-005-3'], deadline: new Date(now.getTime() + 12 * 86400000).toISOString(), assignmentDeadline: new Date(now.getTime() + 13 * 86400000).toISOString(), completed: false },
    ]
  },
  {
    id: 'sp-004',
    enrollmentId: 'e-004',
    weeklyTasks: courses.find(c => c.id === 'c-008')!.chapters.map((ch, i) => ({
      week: i + 1,
      chapters: [ch.id],
      deadline: new Date(now.getTime() + (i - 1) * 7 * 86400000).toISOString(),
      assignmentDeadline: new Date(now.getTime() + (i - 1) * 7 * 86400000 + 86400000).toISOString(),
      completed: i < 2
    }))
  },
];

export const wrongQuestions: WrongQuestion[] = [
  { id: 'wq-1', userId: 'u-stu-1', questionId: 'q-c-001-2-1', chapterId: 'ch-c-001-2', courseId: 'c-001', userAnswer: [1], wrongAt: daysAgo(10), reviewed: false },
  { id: 'wq-2', userId: 'u-stu-1', questionId: 'q-c-001-4-0', chapterId: 'ch-c-001-4', courseId: 'c-001', userAnswer: [2], wrongAt: daysAgo(5), reviewed: false },
  { id: 'wq-3', userId: 'u-stu-1', questionId: 'q-c-003-3-2', chapterId: 'ch-c-003-3', courseId: 'c-003', userAnswer: [0, 1], wrongAt: daysAgo(40), reviewed: true },
  { id: 'wq-4', userId: 'u-stu-1', questionId: 'q-c-005-0-2', chapterId: 'ch-c-005-0', courseId: 'c-005', userAnswer: [1], wrongAt: daysAgo(12), reviewed: false },
];

export const exams: Exam[] = [
  {
    id: 'ex-001',
    courseId: 'c-003',
    userId: 'u-stu-1',
    questions: genQuestions('exam-c003', 20),
    duration: 60,
    startTime: daysAgo(25),
    endTime: daysAgo(25),
    score: 86,
    passed: true,
    certificateId: 'cert-001',
    userAnswers: {}
  },
];

export const certificates: Certificate[] = [
  {
    id: 'cert-001',
    userId: 'u-stu-1',
    courseId: 'c-003',
    issuedAt: daysAgo(25),
    certificateNumber: 'EDU-2026-C003-00128',
    score: 86
  },
];

export const refundRequests: RefundRequest[] = [
  {
    id: 'rf-001',
    enrollmentId: 'e-003',
    userId: 'u-stu-1',
    courseId: 'c-005',
    learnedChapters: 1,
    totalChapters: 6,
    refundAmount: 332.5,
    originalAmount: 399,
    status: 'pending',
    requestedAt: daysAgo(1),
    reason: '课程内容与预期不符'
  },
];

export const commissions: Commission[] = [
  { id: 'cm-001', referrerId: 'u-inst-1', enrollmentId: 'e-001', courseId: 'c-001', amount: 89.85, rate: 0.15, month: '2026-05', status: 'settled', createdAt: daysAgo(30) },
  { id: 'cm-002', referrerId: 'u-inst-1', enrollmentId: 'e-002', courseId: 'c-003', amount: 104.85, rate: 0.15, month: '2026-04', status: 'settled', createdAt: daysAgo(60) },
  { id: 'cm-003', referrerId: 'u-inst-1', enrollmentId: 'e-003', courseId: 'c-005', amount: 59.85, rate: 0.15, month: '2026-06', status: 'pending', createdAt: daysAgo(15) },
];

export const commissionSetting: CommissionSetting = {
  defaultRate: 0.15,
  categoryRates: {
    '前端开发': 0.18,
    '后端开发': 0.15,
    '人工智能': 0.20,
    '数据科学': 0.18,
    '数据库': 0.12,
    '计算机基础': 0.15,
    '产品运营': 0.10,
    '设计': 0.12,
  }
};

export const financeReports: FinanceReport[] = [
  {
    month: '2026-05',
    totalRevenue: 58680,
    totalEnrollments: 128,
    totalRefunds: 3120,
    refundRate: 2.34,
    courseReports: courses.filter(c => c.status === 'published').map(c => ({
      courseId: c.id,
      courseTitle: c.title,
      revenue: Math.floor(c.price * (8 + Math.random() * 20)),
      enrollments: Math.floor(8 + Math.random() * 25),
      refunds: Math.floor(Math.random() * 3),
      refundRate: +(Math.random() * 4).toFixed(2)
    }))
  },
  {
    month: '2026-04',
    totalRevenue: 52340,
    totalEnrollments: 112,
    totalRefunds: 2680,
    refundRate: 2.39,
    courseReports: courses.filter(c => c.status === 'published').slice(0, 5).map(c => ({
      courseId: c.id,
      courseTitle: c.title,
      revenue: Math.floor(c.price * (6 + Math.random() * 18)),
      enrollments: Math.floor(6 + Math.random() * 22),
      refunds: Math.floor(Math.random() * 2),
      refundRate: +(Math.random() * 3.5).toFixed(2)
    }))
  },
];

export const messages: Message[] = [
  { id: 'm-1', userId: 'u-stu-1', type: 'enrollment', title: '报名成功通知', content: '恭喜您成功报名《前端工程化实战》课程，请合理安排学习时间！', read: true, createdAt: daysAgo(30), relatedId: 'e-001' },
  { id: 'm-2', userId: 'u-stu-1', type: 'quiz', title: '章节测验完成', content: '您已完成第3章《React 18 核心原理》测验，得分：92分', read: true, createdAt: daysAgo(18), relatedId: 'ch-c-001-2' },
  { id: 'm-3', userId: 'u-stu-1', type: 'exam', title: '考试通过！', content: '恭喜您通过《算法与数据结构》结业考试，成绩：86分，证书已生成', read: true, createdAt: daysAgo(25), relatedId: 'ex-001' },
  { id: 'm-4', userId: 'u-stu-1', type: 'refund', title: '退课申请已提交', content: '您的《Python 数据分析》退课申请已提交，预计退款 ¥332.50，请等待教务审核', read: false, createdAt: daysAgo(1), relatedId: 'rf-001' },
  { id: 'm-5', userId: 'u-stu-1', type: 'system', title: '学习提醒', content: '本周学习任务：完成第4-5章学习，截止日期：2天后', read: false, createdAt: daysAgo(0) },
  { id: 'm-6', userId: 'u-acad-1', type: 'refund', title: '新退课申请待审核', content: '学员李思琪申请退课《Python 数据分析》，请及时处理', read: false, createdAt: daysAgo(1), relatedId: 'rf-001' },
  { id: 'm-7', userId: 'u-fin-1', type: 'commission', title: '月度佣金明细已生成', content: '2026年5月佣金结算明细已生成，总额 ¥8,426.50', read: false, createdAt: daysAgo(5) },
];

export const courseStats: CourseStats[] = courses.filter(c => c.status === 'published').map(c => ({
  courseId: c.id,
  courseTitle: c.title,
  totalEnrollments: Math.floor(20 + Math.random() * 80),
  completionRate: +(40 + Math.random() * 40).toFixed(1),
  avgScore: +(70 + Math.random() * 20).toFixed(1),
  refundRate: +(Math.random() * 4).toFixed(2)
}));
