import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  BookOpen,
  Calendar,
  TrendingUp,
  Award,
  Clock,
  AlertCircle,
  ArrowRight,
  Crown,
} from 'lucide-react';
import { getCourses, getUserProgress } from '@/db/api';
import type { Course, CourseProgress } from '@/types';
import { toast } from 'sonner';

export default function UserDashboard() {
  const { user, subscription, profile } = useAuth();
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [progress, setProgress] = useState<CourseProgress[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, [user]);

  const loadDashboardData = async () => {
    if (!user) return;

    try {
      const [coursesData, progressData] = await Promise.all([
        getCourses(),
        getUserProgress(user.id),
      ]);

      setCourses(coursesData);
      setProgress(progressData);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const getSubscriptionStatus = () => {
    if (!subscription) {
      return { status: 'Free', color: 'secondary', plan: 'Free Plan' };
    }

    const endDate = new Date(subscription.end_date);
    const now = new Date();
    const daysLeft = Math.ceil((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    if (subscription.status === 'active' && daysLeft > 0) {
      return {
        status: 'Active',
        color: 'default',
        plan: subscription.plan?.name || 'Unknown',
        daysLeft,
        endDate: endDate.toLocaleDateString(),
      };
    }

    return { status: 'Expired', color: 'destructive', plan: subscription.plan?.name || 'Unknown' };
  };

  const subStatus = getSubscriptionStatus();
  const completedCourses = progress.filter((p) => p.completed).length;
  const totalProgress = progress.length > 0
    ? Math.round(progress.reduce((sum, p) => sum + p.progress_percentage, 0) / progress.length)
    : 0;

  if (loading) {
    return (
      <div className="container py-8">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="h-24 bg-muted" />
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Welcome back, <span className="gradient-text">{profile?.full_name || 'Learner'}</span>
        </h1>
        <p className="text-muted-foreground mt-2">Track your learning progress and manage your subscription</p>
      </div>

      {subStatus.status === 'Free' && (
        <Alert className="border-primary bg-primary/5">
          <Crown className="h-4 w-4 text-primary" />
          <AlertDescription>
            <div className="flex items-center justify-between">
              <span>Upgrade to unlock all courses and premium features</span>
              <Button size="sm" onClick={() => navigate('/subscription-plans')}>
                Upgrade Now
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {subStatus.status === 'Active' && subStatus.daysLeft && subStatus.daysLeft <= 7 && (
        <Alert className="border-warning bg-warning/5">
          <AlertCircle className="h-4 w-4 text-warning" />
          <AlertDescription>
            Your subscription expires in {subStatus.daysLeft} days. Renew to continue accessing premium content.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Subscription</CardTitle>
            <Crown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{subStatus.plan}</div>
            <Badge variant={subStatus.color as any} className="mt-2">
              {subStatus.status}
            </Badge>
            {subStatus.endDate && (
              <p className="text-xs text-muted-foreground mt-2">
                Expires: {subStatus.endDate}
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Courses Enrolled</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{progress.length}</div>
            <p className="text-xs text-muted-foreground mt-2">
              {completedCourses} completed
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Overall Progress</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalProgress}%</div>
            <Progress value={totalProgress} className="mt-2" />
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Certificates</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedCourses}</div>
            <p className="text-xs text-muted-foreground mt-2">
              {subscription?.plan?.has_certificates ? 'Available' : 'Upgrade for certificates'}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Your latest learning progress</CardDescription>
          </CardHeader>
          <CardContent>
            {progress.length === 0 ? (
              <div className="text-center py-8">
                <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No activity yet</p>
                <Button className="mt-4" onClick={() => navigate('/courses')}>
                  Start Learning
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {progress.slice(0, 5).map((item) => {
                  const course = courses.find((c) => c.id === item.course_id);
                  return (
                    <div key={item.id} className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="font-medium text-sm">{course?.title || 'Unknown Course'}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Progress value={item.progress_percentage} className="flex-1 h-2" />
                          <span className="text-xs text-muted-foreground">{item.progress_percentage}%</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Manage your learning experience</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button className="w-full justify-between" onClick={() => navigate('/courses')}>
              Browse Courses
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button variant="outline" className="w-full justify-between" onClick={() => navigate('/subscription-plans')}>
              {subscription ? 'Manage Subscription' : 'Upgrade Plan'}
              <Crown className="h-4 w-4" />
            </Button>
            <Button variant="outline" className="w-full justify-between" onClick={() => navigate('/profile')}>
              Profile Settings
              <ArrowRight className="h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
