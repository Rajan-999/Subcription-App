import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Clock, User, Lock, BookOpen, Search } from 'lucide-react';
import { getCourses } from '@/db/api';
import type { Course } from '@/types';
import { toast } from 'sonner';

export default function Courses() {
  const { user, subscription } = useAuth();
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [filteredCourses, setFilteredCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadCourses();
  }, []);

  useEffect(() => {
    if (searchQuery) {
      const filtered = courses.filter((course) =>
        course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        course.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredCourses(filtered);
    } else {
      setFilteredCourses(courses);
    }
  }, [searchQuery, courses]);

  const loadCourses = async () => {
    try {
      const data = await getCourses();
      setCourses(data);
      setFilteredCourses(data);
    } catch (error) {
      console.error('Failed to load courses:', error);
      toast.error('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  const canAccessCourse = (course: Course) => {
    if (course.is_demo) return true;
    if (!user) return false;
    if (!subscription || subscription.status !== 'active') return false;

    const planName = subscription.plan?.name || '';
    
    if (course.plan_required === 'free') return true;
    if (course.plan_required === 'basic') {
      return planName === 'Basic Plan' || planName === 'Premium Plan';
    }
    if (course.plan_required === 'premium') {
      return planName === 'Premium Plan';
    }

    return false;
  };

  const getPlanBadge = (planRequired: string) => {
    if (planRequired === 'free') return <Badge variant="secondary">Free</Badge>;
    if (planRequired === 'basic') return <Badge className="bg-primary">Basic</Badge>;
    if (planRequired === 'premium') return <Badge className="bg-secondary">Premium</Badge>;
    return null;
  };

  const handleCourseClick = (course: Course) => {
    if (canAccessCourse(course)) {
      navigate(`/courses/${course.id}`);
    } else {
      toast.error('Upgrade your subscription to access this course');
      navigate('/subscription-plans');
    }
  };

  if (loading) {
    return (
      <div className="container py-8">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="h-48 bg-muted" />
              <CardContent className="h-32 bg-muted/50" />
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
          Explore <span className="gradient-text">Courses</span>
        </h1>
        <p className="text-muted-foreground mt-2">
          Discover courses across various domains and skill levels
        </p>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search courses..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredCourses.map((course) => {
          const hasAccess = canAccessCourse(course);

          return (
            <Card
              key={course.id}
              className={`group cursor-pointer shadow-card hover:shadow-hover transition-all ${
                !hasAccess ? 'opacity-75' : ''
              }`}
              onClick={() => handleCourseClick(course)}
            >
              <div className="relative overflow-hidden rounded-t-lg">
                <img
                  src={course.thumbnail || 'https://miaoda-site-img.s3cdn.medo.dev/images/KLing_e8ffc93c-e7f8-4212-a3cb-fcdf894f994c.jpg'}
                  alt={course.title}
                  className="w-full h-48 object-cover group-hover:scale-105 transition-transform"
                />
                {!hasAccess && (
                  <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
                    <Lock className="h-8 w-8 text-muted-foreground" />
                  </div>
                )}
                <div className="absolute top-3 right-3">
                  {getPlanBadge(course.plan_required)}
                </div>
              </div>

              <CardHeader>
                <CardTitle className="line-clamp-2">{course.title}</CardTitle>
                <CardDescription className="line-clamp-2">
                  {course.description || 'No description available'}
                </CardDescription>
              </CardHeader>

              <CardContent>
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <User className="h-4 w-4" />
                    <span>{course.instructor || 'Unknown'}</span>
                  </div>
                  {course.duration_minutes && (
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      <span>{course.duration_minutes} min</span>
                    </div>
                  )}
                </div>

                <Button
                  className="w-full mt-4"
                  variant={hasAccess ? 'default' : 'outline'}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleCourseClick(course);
                  }}
                >
                  {hasAccess ? (
                    <>
                      <BookOpen className="mr-2 h-4 w-4" />
                      Start Learning
                    </>
                  ) : (
                    <>
                      <Lock className="mr-2 h-4 w-4" />
                      Upgrade to Access
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {filteredCourses.length === 0 && (
        <div className="text-center py-12">
          <BookOpen className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No courses found</h3>
          <p className="text-muted-foreground">Try adjusting your search query</p>
        </div>
      )}
    </div>
  );
}
