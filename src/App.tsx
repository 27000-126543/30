import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "@/pages/Login";
import AppLayout from "@/components/AppLayout";
import Messages from "@/pages/Messages";

import InstructorDashboard from "@/pages/instructor/Dashboard";
import InstructorCourses from "@/pages/instructor/Courses";
import InstructorCourseEdit from "@/pages/instructor/CourseEdit";
import InstructorKnowledgeGraph from "@/pages/instructor/KnowledgeGraph";

import StudentPlaza from "@/pages/student/Plaza";
import StudentMyCourses from "@/pages/student/MyCourses";
import StudentStudy from "@/pages/student/Study";
import StudentQuiz from "@/pages/student/Quiz";
import StudentWrongBook from "@/pages/student/WrongBook";
import StudentExam from "@/pages/student/Exam";
import StudentCertificates from "@/pages/student/Certificates";
import StudentRefund from "@/pages/student/Refund";

import AcademicDashboard from "@/pages/academic/Dashboard";
import AcademicCourseManagement from "@/pages/academic/CourseManagement";
import AcademicRefundAudit from "@/pages/academic/RefundAudit";

import FinanceDashboard from "@/pages/finance/Dashboard";
import FinanceMonthlyReport from "@/pages/finance/MonthlyReport";
import FinanceCommissions from "@/pages/finance/Commissions";

import AdminCommission from "@/pages/admin/Commission";
import AdminUsers from "@/pages/admin/Users";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route element={<AppLayout />}>
          <Route path="/" element={<Navigate to="/login" replace />} />

          <Route path="/instructor/dashboard" element={<InstructorDashboard />} />
          <Route path="/instructor/courses" element={<InstructorCourses />} />
          <Route path="/instructor/courses/create" element={<InstructorCourseEdit />} />
          <Route path="/instructor/courses/:id/edit" element={<InstructorCourseEdit />} />
          <Route path="/instructor/courses/:id/knowledge-graph" element={<InstructorKnowledgeGraph />} />

          <Route path="/student/plaza" element={<StudentPlaza />} />
          <Route path="/student/my-courses" element={<StudentMyCourses />} />
          <Route path="/student/study/:enrollmentId" element={<StudentStudy />} />
          <Route path="/student/quiz/:chapterId" element={<StudentQuiz />} />
          <Route path="/student/wrong-book" element={<StudentWrongBook />} />
          <Route path="/student/exam/:courseId" element={<StudentExam />} />
          <Route path="/student/certificates" element={<StudentCertificates />} />
          <Route path="/student/refund/:enrollmentId" element={<StudentRefund />} />

          <Route path="/academic/dashboard" element={<AcademicDashboard />} />
          <Route path="/academic/course-management" element={<AcademicCourseManagement />} />
          <Route path="/academic/refund-audit" element={<AcademicRefundAudit />} />

          <Route path="/finance/dashboard" element={<FinanceDashboard />} />
          <Route path="/finance/monthly-report" element={<FinanceMonthlyReport />} />
          <Route path="/finance/commissions" element={<FinanceCommissions />} />

          <Route path="/admin/commission" element={<AdminCommission />} />
          <Route path="/admin/users" element={<AdminUsers />} />

          <Route path="/messages" element={<Messages />} />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}
