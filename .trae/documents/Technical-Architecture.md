## 1. 架构设计

```mermaid
graph TB
    subgraph "前端层"
        A["React 18 + TypeScript"]
        B["React Router v6 路由"]
        C["Zustand 状态管理"]
        D["Tailwind CSS 样式"]
        E["Lucide React 图标"]
    end
    
    subgraph "后端层"
        F["Express.js API 服务"]
        G["认证中间件 JWT"]
        H["角色权限控制 RBAC"]
        I["业务逻辑 Service"]
    end
    
    subgraph "数据层"
        J["Mock 数据 (内存存储)"]
        K["数据模型定义"]
    end
    
    subgraph "功能服务"
        L["消息推送服务"]
        M["智能推荐引擎"]
        N["自动组卷判分"]
        O["佣金计算服务"]
        P["退款计算服务"]
    end
    
    A --> B --> C --> F
    F --> G --> H --> I
    I --> J
    I --> L
    I --> M
    I --> N
    I --> O
    I --> P
    J --> K
```

## 2. 技术描述

- **前端**: React@18 + TypeScript + Vite
- **路由**: react-router-dom@6
- **状态管理**: zustand@4
- **样式**: tailwindcss@3
- **图标**: lucide-react
- **后端**: Express@4 + TypeScript
- **初始化工具**: vite-init (react-express-ts 模板)
- **数据库**: 内存 Mock 数据（JSON 结构存储）

## 3. 路由定义

| 路由 | 用途 | 权限角色 |
|------|------|----------|
| /login | 登录与角色选择页 | 公开 |
| /instructor/dashboard | 讲师工作台首页 | 讲师 |
| /instructor/courses | 我的课程列表 | 讲师 |
| /instructor/courses/create | 创建新课程 | 讲师 |
| /instructor/courses/:id/edit | 编辑课程 | 讲师 |
| /instructor/courses/:id/knowledge-graph | 课程知识图谱 | 讲师 |
| /student/plaza | 课程广场 | 学员 |
| /student/my-courses | 我的课程 | 学员 |
| /student/study/:enrollmentId | 课程学习页 | 学员 |
| /student/quiz/:chapterId | 章节测验 | 学员 |
| /student/wrong-book | 错题本 | 学员 |
| /student/exam/:courseId | 在线考试 | 学员 |
| /student/certificates | 我的证书 | 学员 |
| /student/refund/:enrollmentId | 申请退课 | 学员 |
| /academic/dashboard | 教务数据看板 | 教务专员 |
| /academic/course-management | 课程管理 | 教务专员 |
| /academic/refund-audit | 退课审核 | 教务专员 |
| /finance/dashboard | 财务报表中心 | 财务主管 |
| /finance/monthly-report | 月度运营报表 | 财务主管 |
| /admin/commission | 分销佣金设置 | 平台管理员 |
| /admin/users | 用户管理 | 平台管理员 |
| /messages | 消息中心 | 所有已登录用户 |

## 4. API 定义

```typescript
// 认证
interface LoginRequest { email: string; password: string; role: UserRole; }
interface LoginResponse { token: string; user: User; }

// 课程
interface Course {
  id: string; title: string; description: string; coverImage: string;
  instructorId: string; keywords: string[]; difficulty: 'beginner' | 'intermediate' | 'advanced';
  price: number; chapters: Chapter[]; status: 'draft' | 'published';
  publishTime: string; relatedCourseIds: string[]; knowledgeGraph: KnowledgeNode[];
}

interface Chapter {
  id: string; title: string; videoUrl: string; duration: number; order: number;
  quiz: Quiz;
}

interface Quiz {
  questions: Question[]; passingScore: number;
}

interface Question {
  id: string; type: 'single' | 'multiple' | 'judge'; content: string;
  options: string[]; correctAnswer: number[]; explanation: string;
}

// 学习计划
interface StudyPlan {
  id: string; enrollmentId: string; weeklyTasks: WeeklyTask[];
}

interface WeeklyTask {
  week: number; chapters: string[]; deadline: string; assignmentDeadline: string;
  completed: boolean;
}

// 报名
interface Enrollment {
  id: string; userId: string; courseId: string; enrolledAt: string;
  progress: number; completedChapters: string[]; studyPlanId: string;
  status: 'studying' | 'completed' | 'refunded' | 'refund_pending';
}

// 考试
interface Exam {
  id: string; courseId: string; userId: string; questions: Question[];
  duration: number; startTime: string; endTime?: string; score?: number;
  passed?: boolean; certificateId?: string;
}

// 证书
interface Certificate {
  id: string; userId: string; courseId: string; issuedAt: string;
  certificateNumber: string; score: number;
}

// 退课
interface RefundRequest {
  id: string; enrollmentId: string; userId: string; courseId: string;
  learnedChapters: number; totalChapters: number; refundAmount: number;
  originalAmount: number; status: 'pending' | 'approved' | 'rejected';
  requestedAt: string; reviewedAt?: string; reviewerId?: string;
}

// 分销佣金
interface Commission {
  id: string; referrerId: string; enrollmentId: string; courseId: string;
  amount: number; rate: number; month: string; status: 'pending' | 'settled';
}

interface CommissionSetting {
  defaultRate: number; categoryRates: Record<string, number>;
}

// 财务报表
interface FinanceReport {
  month: string; totalRevenue: number; totalEnrollments: number;
  totalRefunds: number; refundRate: number;
  courseReports: CourseFinanceReport[];
}

interface CourseFinanceReport {
  courseId: string; courseTitle: string; revenue: number;
  enrollments: number; refunds: number; refundRate: number;
}

// 消息
interface Message {
  id: string; userId: string; type: 'enrollment' | 'quiz' | 'exam' | 'refund' | 'commission' | 'system';
  title: string; content: string; read: boolean; createdAt: string; relatedId?: string;
}
```

## 5. 后端服务架构

```mermaid
graph LR
    A["路由层 Routes"] --> B["中间件 Middleware"]
    B --> C["控制器 Controllers"]
    C --> D["服务层 Services"]
    D --> E["数据层 Data Repositories"]
    E --> F["内存数据存储 MockDB"]
    
    D --> G["消息服务 MessageService"]
    D --> H["推荐服务 RecommendService"]
    D --> I["组卷服务 ExamService"]
    D --> J["佣金服务 CommissionService"]
    D --> K["退款服务 RefundService"]
```

## 6. 数据模型

### 6.1 ER 图

```mermaid
erDiagram
    USER ||--o{ COURSE : teaches
    USER ||--o{ ENROLLMENT : enrolls
    USER ||--o{ REFUND_REQUEST : submits
    USER ||--o{ EXAM : takes
    USER ||--o{ CERTIFICATE : earns
    USER ||--o{ MESSAGE : receives
    USER ||--o{ COMMISSION : refers
    
    COURSE ||--o{ CHAPTER : contains
    COURSE ||--o{ ENROLLMENT : has
    COURSE ||--o{ EXAM : generates
    COURSE ||--o{ REFUND_REQUEST : involves
    COURSE ||--o{ COMMISSION : produces
    COURSE ||--o{ KNOWLEDGE_NODE : forms
    
    CHAPTER ||--o{ QUIZ : has
    QUIZ ||--o{ QUESTION : contains
    
    ENROLLMENT ||--|| STUDY_PLAN : has
    ENROLLMENT ||--o{ REFUND_REQUEST : generates
    
    EXAM ||--|| CERTIFICATE : issues
    
    COMMISSION_SETTING ||--o{ COMMISSION : applies
```

### 6.2 初始数据结构

系统启动时加载以下 Mock 数据：
- 5 个示例用户（每种角色各一个）
- 8 门完整课程（含章节、视频、测验题目）
- 3 份知识图谱数据
- 示例报名记录、学习进度数据
- 示例退课申请
- 示例考试记录与证书
- 分销佣金配置
- 历史财务报表数据
- 系统消息示例
