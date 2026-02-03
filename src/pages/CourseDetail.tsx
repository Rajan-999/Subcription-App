import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ArrowLeft, Play, CheckCircle2, Clock, User, Lock, BookOpen } from 'lucide-react';
import { getCourse, getCourseVideos, getUserProgress, updateProgress } from '@/db/api';
import type { Course, CourseVideo, CourseProgress } from '@/types';
import { toast } from 'sonner';

export default function CourseDetail() {
  const { courseId } = useParams<{ courseId: string }>();
  const { user, subscription } = useAuth();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [videos, setVideos] = useState<CourseVideo[]>([]);
  const [progress, setProgress] = useState<CourseProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVideo, setSelectedVideo] = useState<CourseVideo | null>(null);

  useEffect(() => {
    if (courseId) {
      loadCourseData();
    }
  }, [courseId, user]);

  const loadCourseData = async () => {
    if (!courseId) return;

    try {
      const [courseData, videosData, progressData] = await Promise.all([
        getCourse(courseId),
        getCourseVideos(courseId),
        user ? getUserProgress(user.id) : Promise.resolve([]),
      ]);

      setCourse(courseData);
      setVideos(videosData);
      setProgress(progressData.filter((p) => p.course_id === courseId));
      
      if (videosData.length > 0) {
        setSelectedVideo(videosData[0]);
      }
    } catch (error) {
      console.error('Failed to load course:', error);
      toast.error('Failed to load course details');
    } finally {
      setLoading(false);
    }
  };

  const canAccessVideo = (video: CourseVideo) => {
    if (video.is_free) return true;
    if (!user || !subscription || subscription.status !== 'active') return false;

    const planName = subscription.plan?.name || '';
    
    if (course?.plan_required === 'free') return true;
    if (course?.plan_required === 'basic') {
      return planName === 'Basic Plan' || planName === 'Premium Plan';
    }
    if (course?.plan_required === 'premium') {
      return planName === 'Premium Plan';
    }

    return false;
  };

  const handleVideoComplete = async (video: CourseVideo) => {
    if (!user || !courseId) return;

    try {
      await updateProgress(user.id, courseId, video.id, {
        completed: true,
        progress_percentage: 100,
      });
      
      await loadCourseData();
      toast.success('Video marked as complete!');
    } catch (error) {
      console.error('Failed to update progress:', error);
      toast.error('Failed to update progress');
    }
  };

  const isVideoCompleted = (videoId: string) => {
    return progress.some((p) => p.video_id === videoId && p.completed);
  };

  const courseProgress = videos.length > 0
    ? Math.round((progress.filter((p) => p.completed).length / videos.length) * 100)
    : 0;

  if (loading) {
    return (
      <div className="container py-8">
        <Card className="animate-pulse">
          <CardHeader className="h-64 bg-muted" />
          <CardContent className="h-96 bg-muted/50" />
        </Card>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="container py-8">
        <Alert variant="destructive">
          <AlertDescription>Course not found</AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="container py-8 space-y-6">
      <Button variant="ghost" onClick={() => navigate('/courses')}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Courses
      </Button>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card className="shadow-card">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-2xl">{course.title}</CardTitle>
                  <CardDescription className="mt-2">{course.description}</CardDescription>
                </div>
                <Badge variant={course.is_demo ? 'secondary' : 'default'}>
                  {course.is_demo ? 'Demo' : course.plan_required}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  <span>{course.instructor || 'Unknown'}</span>
                </div>
                {course.duration_minutes && (
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    <span>{course.duration_minutes} minutes</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4" />
                  <span>{videos.length} videos</span>
                </div>
              </div>

              {user && (
                <div className="mt-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Your Progress</span>
                    <span className="text-sm text-muted-foreground">{courseProgress}%</span>
                  </div>
                  <Progress value={courseProgress} />
                </div>
              )}
            </CardContent>
          </Card>

          {selectedVideo && (
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle>{selectedVideo.title}</CardTitle>
                {selectedVideo.description && (
                  <CardDescription>{selectedVideo.description}</CardDescription>
                )}
              </CardHeader>
              <CardContent>
                <div className="aspect-video bg-muted rounded-lg flex items-center justify-center mb-4">
                  {canAccessVideo(selectedVideo) ? (
                    <div className="text-center">
                      <Play className="h-16 w-16 text-primary mx-auto mb-4" />
                      <p className="text-sm text-muted-foreground">Video Player</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {selectedVideo.video_url}
                      </p>
                    </div>
                  ) : (
                    <div className="text-center">
                      <Lock className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                      <p className="text-sm font-medium">Upgrade to access this video</p>
                      <Button className="mt-4" onClick={() => navigate('/subscription-plans')}>
                        View Plans
                      </Button>
                    </div>
                  )}
                </div>

                {canAccessVideo(selectedVideo) && !isVideoCompleted(selectedVideo.id) && (
                  <Button
                    className="w-full"
                    onClick={() => handleVideoComplete(selectedVideo)}
                  >
                    <CheckCircle2 className="mr-2 h-4 w-4" />
                    Mark as Complete
                  </Button>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        <div className="lg:col-span-1">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle>Course Content</CardTitle>
              <CardDescription>{videos.length} videos</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {videos.map((video, index) => {
                  const hasAccess = canAccessVideo(video);
                  const isCompleted = isVideoCompleted(video.id);
                  const isSelected = selectedVideo?.id === video.id;

                  return (
                    <button
                      key={video.id}
                      onClick={() => setSelectedVideo(video)}
                      className={`w-full text-left p-3 rounded-lg border transition-colors ${
                        isSelected
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:bg-muted'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 mt-1">
                          {isCompleted ? (
                            <CheckCircle2 className="h-5 w-5 text-success" />
                          ) : hasAccess ? (
                            <Play className="h-5 w-5 text-primary" />
                          ) : (
                            <Lock className="h-5 w-5 text-muted-foreground" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium line-clamp-2">
                            {index + 1}. {video.title}
                          </p>
                          {video.duration_minutes && (
                            <p className="text-xs text-muted-foreground mt-1">
                              {video.duration_minutes} min
                            </p>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
