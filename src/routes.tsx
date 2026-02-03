import type { ReactNode } from 'react';
import { UserLayout } from './components/layouts/UserLayout';
import { AdminLayout } from './components/layouts/AdminLayout';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import SubscriptionPlans from './pages/SubscriptionPlans';
import PaymentSuccess from './pages/PaymentSuccess';
import UserDashboard from './pages/UserDashboard';
import Courses from './pages/Courses';
import CourseDetail from './pages/CourseDetail';
import Profile from './pages/Profile';
import AdminDashboard from './pages/admin/AdminDashboard';
import PlanManagement from './pages/admin/PlanManagement';
import UserManagement from './pages/admin/UserManagement';
import TransactionHistory from './pages/admin/TransactionHistory';
import Analytics from './pages/admin/Analytics';
import NotFound from './pages/NotFound';

interface RouteConfig {
  name: string;
  path: string;
  element: ReactNode;
  visible?: boolean;
  children?: RouteConfig[];
}

const routes: RouteConfig[] = [
  {
    name: 'User Routes',
    path: '/',
    element: <UserLayout />,
    children: [
      {
        name: 'Landing',
        path: '/',
        element: <Landing />,
      },
      {
        name: 'Subscription Plans',
        path: '/subscription-plans',
        element: <SubscriptionPlans />,
      },
      {
        name: 'Courses',
        path: '/courses',
        element: <Courses />,
      },
      {
        name: 'Course Detail',
        path: '/courses/:courseId',
        element: <CourseDetail />,
      },
      {
        name: 'Dashboard',
        path: '/dashboard',
        element: <UserDashboard />,
      },
      {
        name: 'Profile',
        path: '/profile',
        element: <Profile />,
      },
    ],
  },
  {
    name: 'Admin Routes',
    path: '/admin',
    element: <AdminLayout />,
    children: [
      {
        name: 'Admin Dashboard',
        path: '/admin',
        element: <AdminDashboard />,
      },
      {
        name: 'Plan Management',
        path: '/admin/plans',
        element: <PlanManagement />,
      },
      {
        name: 'User Management',
        path: '/admin/users',
        element: <UserManagement />,
      },
      {
        name: 'Transaction History',
        path: '/admin/transactions',
        element: <TransactionHistory />,
      },
      {
        name: 'Analytics',
        path: '/admin/analytics',
        element: <Analytics />,
      },
    ],
  },
  {
    name: 'Login',
    path: '/login',
    element: <Login />,
  },
  {
    name: 'Register',
    path: '/register',
    element: <Register />,
  },
  {
    name: 'Payment Success',
    path: '/payment-success',
    element: <PaymentSuccess />,
  },
  {
    name: 'Not Found',
    path: '*',
    element: <NotFound />,
  },
];

export default routes;
