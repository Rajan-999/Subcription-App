export type UserRole = 'user' | 'admin';
export type SubscriptionStatus = 'active' | 'expired' | 'cancelled';
export type OrderStatus = 'pending' | 'completed' | 'cancelled' | 'refunded';

export interface Profile {
  id: string;
  email: string;
  full_name?: string;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  currency: string;
  duration_days: number;
  features: string[];
  max_courses?: number;
  has_certificates: boolean;
  has_live_sessions: boolean;
  has_priority_support: boolean;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface Subscription {
  id: string;
  user_id: string;
  plan_id: string;
  status: SubscriptionStatus;
  start_date: string;
  end_date: string;
  auto_renew: boolean;
  created_at: string;
  updated_at: string;
  plan?: SubscriptionPlan;
}

export interface Course {
  id: string;
  title: string;
  description?: string;
  thumbnail?: string;
  plan_required: string;
  duration_minutes?: number;
  instructor?: string;
  is_demo: boolean;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CourseVideo {
  id: string;
  course_id: string;
  title: string;
  description?: string;
  video_url: string;
  duration_minutes?: number;
  display_order: number;
  is_free: boolean;
  created_at: string;
  updated_at: string;
}

export interface CourseProgress {
  id: string;
  user_id: string;
  course_id: string;
  video_id?: string;
  completed: boolean;
  progress_percentage: number;
  last_watched_at: string;
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: string;
  user_id?: string;
  plan_id?: string;
  items: any[];
  total_amount: number;
  currency: string;
  status: OrderStatus;
  stripe_session_id?: string;
  stripe_payment_intent_id?: string;
  customer_email?: string;
  customer_name?: string;
  payment_method?: string;
  payment_method_details?: any;
  completed_at?: string;
  created_at: string;
  updated_at: string;
  plan?: SubscriptionPlan;
}

export interface DashboardStats {
  totalUsers: number;
  activeSubscriptions: number;
  totalRevenue: number;
  monthlyRevenue: number;
}

export interface UserDashboardData {
  subscription?: Subscription;
  enrolledCourses: Course[];
  recentProgress: CourseProgress[];
}
