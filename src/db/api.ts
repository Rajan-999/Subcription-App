import { supabase } from './supabase';
import type {
  Profile,
  SubscriptionPlan,
  Subscription,
  Course,
  CourseVideo,
  CourseProgress,
  Order,
  DashboardStats,
} from '@/types';

// Profile APIs
export const getProfile = async (userId: string): Promise<Profile | null> => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();
  
  if (error) throw error;
  return data;
};

export const updateProfile = async (userId: string, updates: Partial<Profile>): Promise<Profile> => {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

export const getAllProfiles = async (): Promise<Profile[]> => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });
  
  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

// Subscription Plan APIs
export const getSubscriptionPlans = async (): Promise<SubscriptionPlan[]> => {
  const { data, error } = await supabase
    .from('subscription_plans')
    .select('*')
    .eq('is_active', true)
    .order('display_order', { ascending: true });
  
  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

export const getSubscriptionPlan = async (planId: string): Promise<SubscriptionPlan | null> => {
  const { data, error } = await supabase
    .from('subscription_plans')
    .select('*')
    .eq('id', planId)
    .maybeSingle();
  
  if (error) throw error;
  return data;
};

export const createSubscriptionPlan = async (plan: Partial<SubscriptionPlan>): Promise<SubscriptionPlan> => {
  const { data, error } = await supabase
    .from('subscription_plans')
    .insert(plan)
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

export const updateSubscriptionPlan = async (planId: string, updates: Partial<SubscriptionPlan>): Promise<SubscriptionPlan> => {
  const { data, error } = await supabase
    .from('subscription_plans')
    .update(updates)
    .eq('id', planId)
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

export const deleteSubscriptionPlan = async (planId: string): Promise<void> => {
  const { error } = await supabase
    .from('subscription_plans')
    .update({ is_active: false })
    .eq('id', planId);
  
  if (error) throw error;
};

// Subscription APIs
export const getUserSubscription = async (userId: string): Promise<Subscription | null> => {
  const { data, error } = await supabase
    .from('subscriptions')
    .select('*, plan:subscription_plans(*)')
    .eq('user_id', userId)
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  
  if (error) throw error;
  return data;
};

export const getAllSubscriptions = async (): Promise<Subscription[]> => {
  const { data, error } = await supabase
    .from('subscriptions')
    .select('*, plan:subscription_plans(*)')
    .order('created_at', { ascending: false });
  
  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

export const cancelSubscription = async (subscriptionId: string): Promise<void> => {
  const { error } = await supabase
    .from('subscriptions')
    .update({ status: 'cancelled' })
    .eq('id', subscriptionId);
  
  if (error) throw error;
};

// Course APIs
export const getCourses = async (): Promise<Course[]> => {
  const { data, error } = await supabase
    .from('courses')
    .select('*')
    .eq('is_active', true)
    .order('display_order', { ascending: true });
  
  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

export const getCourse = async (courseId: string): Promise<Course | null> => {
  const { data, error } = await supabase
    .from('courses')
    .select('*')
    .eq('id', courseId)
    .maybeSingle();
  
  if (error) throw error;
  return data;
};

export const createCourse = async (course: Partial<Course>): Promise<Course> => {
  const { data, error } = await supabase
    .from('courses')
    .insert(course)
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

export const updateCourse = async (courseId: string, updates: Partial<Course>): Promise<Course> => {
  const { data, error } = await supabase
    .from('courses')
    .update(updates)
    .eq('id', courseId)
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

export const deleteCourse = async (courseId: string): Promise<void> => {
  const { error } = await supabase
    .from('courses')
    .update({ is_active: false })
    .eq('id', courseId);
  
  if (error) throw error;
};

// Course Video APIs
export const getCourseVideos = async (courseId: string): Promise<CourseVideo[]> => {
  const { data, error } = await supabase
    .from('course_videos')
    .select('*')
    .eq('course_id', courseId)
    .order('display_order', { ascending: true });
  
  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

export const createCourseVideo = async (video: Partial<CourseVideo>): Promise<CourseVideo> => {
  const { data, error } = await supabase
    .from('course_videos')
    .insert(video)
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

// Course Progress APIs
export const getUserProgress = async (userId: string): Promise<CourseProgress[]> => {
  const { data, error } = await supabase
    .from('course_progress')
    .select('*')
    .eq('user_id', userId)
    .order('last_watched_at', { ascending: false });
  
  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

export const updateProgress = async (
  userId: string,
  courseId: string,
  videoId: string,
  progress: Partial<CourseProgress>
): Promise<CourseProgress> => {
  const { data, error } = await supabase
    .from('course_progress')
    .upsert({
      user_id: userId,
      course_id: courseId,
      video_id: videoId,
      ...progress,
      last_watched_at: new Date().toISOString(),
    })
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

// Order APIs
export const getUserOrders = async (userId: string): Promise<Order[]> => {
  const { data, error } = await supabase
    .from('orders')
    .select('*, plan:subscription_plans(*)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  
  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

export const getAllOrders = async (): Promise<Order[]> => {
  const { data, error } = await supabase
    .from('orders')
    .select('*, plan:subscription_plans(*)')
    .order('created_at', { ascending: false });
  
  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

export const getOrder = async (orderId: string): Promise<Order | null> => {
  const { data, error } = await supabase
    .from('orders')
    .select('*, plan:subscription_plans(*)')
    .eq('id', orderId)
    .maybeSingle();
  
  if (error) throw error;
  return data;
};

// Payment APIs
export const createCheckoutSession = async (planId: string) => {
  const { data, error } = await supabase.functions.invoke('create_stripe_checkout', {
    body: { planId },
  });

  if (error) throw error;
  return data;
};

export const verifyPayment = async (sessionId: string) => {
  const { data, error } = await supabase.functions.invoke('verify_stripe_payment', {
    body: { sessionId },
  });

  if (error) throw error;
  return data;
};

// Dashboard Stats APIs
export const getDashboardStats = async (): Promise<DashboardStats> => {
  const [usersResult, subsResult, ordersResult] = await Promise.all([
    supabase.from('profiles').select('id', { count: 'exact', head: true }),
    supabase.from('subscriptions').select('id', { count: 'exact', head: true }).eq('status', 'active'),
    supabase.from('orders').select('total_amount, created_at').eq('status', 'completed'),
  ]);

  const totalUsers = usersResult.count || 0;
  const activeSubscriptions = subsResult.count || 0;
  
  const orders = Array.isArray(ordersResult.data) ? ordersResult.data : [];
  const totalRevenue = orders.reduce((sum, order) => sum + Number(order.total_amount || 0), 0);
  
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const monthlyOrders = orders.filter(order => {
    const orderDate = new Date(order.created_at);
    return orderDate.getMonth() === currentMonth && orderDate.getFullYear() === currentYear;
  });
  const monthlyRevenue = monthlyOrders.reduce((sum, order) => sum + Number(order.total_amount || 0), 0);

  return {
    totalUsers,
    activeSubscriptions,
    totalRevenue,
    monthlyRevenue,
  };
};
