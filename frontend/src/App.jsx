import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, useSearchParams } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import About from './pages/About';
import Breeding from './pages/Breeding';
import Training from './pages/Training';
import Courses from './pages/Courses';
import Course from './pages/Course';
import Clients from './pages/Clients';
import Contact from './pages/Contact';
import Login from './pages/Login';
import MyCourses from './pages/MyCourses';
import { NotFound, Privacy, Terms } from './pages/Legal';

// Admin panel is code-split: its JS + CSS load only when someone opens /admin
const AdminLayout = lazy(() => import('./admin/AdminLayout'));
const AdminLogin = lazy(() => import('./admin/AdminLogin'));
const CourseEditor = lazy(() => import('./admin/CourseEditor'));
const Settings = lazy(() => import('./admin/Settings'));
const PaymentsView = lazy(() => import('./admin/Payments'));
const ClientsView = lazy(() => import('./admin/ClientViews').then(m => ({ default: m.ClientsView })));
const ClientEditor = lazy(() => import('./admin/ClientViews').then(m => ({ default: m.ClientEditor })));
const DashboardView = lazy(() => import('./admin/Views').then(m => ({ default: m.DashboardView })));
const CoursesView = lazy(() => import('./admin/Views').then(m => ({ default: m.CoursesView })));
const SalesView = lazy(() => import('./admin/Views').then(m => ({ default: m.SalesView })));
const StudentsView = lazy(() => import('./admin/Views').then(m => ({ default: m.StudentsView })));
const EnquiriesView = lazy(() => import('./admin/Views').then(m => ({ default: m.EnquiriesView })));

// old links like /course?c=slug keep working
function LegacyCourse() {
  const [p] = useSearchParams();
  const slug = p.get('c');
  return <Navigate to={slug ? `/courses/${encodeURIComponent(slug)}` : '/courses'} replace />;
}

export default function App() {
  return (
    <Suspense fallback={null}>
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="breeding" element={<Breeding />} />
        <Route path="training" element={<Training />} />
        <Route path="courses" element={<Courses />} />
        <Route path="courses/:slug" element={<Course />} />
        <Route path="course" element={<LegacyCourse />} />
        <Route path="clients" element={<Clients />} />
        <Route path="contact" element={<Contact />} />
        <Route path="login" element={<Login />} />
        <Route path="my-courses" element={<MyCourses />} />
        <Route path="privacy" element={<Privacy />} />
        <Route path="terms" element={<Terms />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route path="admin/login" element={<AdminLogin />} />
      <Route path="admin" element={<AdminLayout />}>
        <Route index element={<DashboardView />} />
        <Route path="courses" element={<CoursesView />} />
        <Route path="courses/new" element={<CourseEditor />} />
        <Route path="courses/:id/edit" element={<CourseEditor />} />
        <Route path="payments" element={<PaymentsView />} />
        <Route path="sales" element={<SalesView />} />
        <Route path="students" element={<StudentsView />} />
        <Route path="enquiries" element={<EnquiriesView />} />
        <Route path="clients" element={<ClientsView />} />
        <Route path="clients/:id" element={<ClientEditor />} />
        <Route path="settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Route>
    </Routes>
    </Suspense>
  );
}
