import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { GraduationCap, BookOpen, Award, Users, ArrowRight, CheckCircle2 } from 'lucide-react';

const features = [
  {
    icon: BookOpen,
    title: 'Comprehensive Courses',
    description: 'Access hundreds of courses across various domains taught by industry experts',
  },
  {
    icon: Award,
    title: 'Earn Certificates',
    description: 'Get recognized with certificates upon course completion to boost your career',
  },
  {
    icon: Users,
    title: 'Live Sessions',
    description: 'Interact with instructors in real-time through exclusive live sessions',
  },
];

const stats = [
  { label: 'Active Students', value: '10,000+' },
  { label: 'Expert Instructors', value: '500+' },
  { label: 'Course Hours', value: '50,000+' },
  { label: 'Success Rate', value: '95%' },
];

export default function Landing() {
  return (
    <div className="flex flex-col">
      <section className="relative overflow-hidden bg-gradient-background py-20 md:py-32">
        <div className="container relative z-10">
          <div className="mx-auto max-w-4xl text-center">
            <div className="mb-6 inline-flex items-center rounded-full border border-border bg-muted px-4 py-2 text-sm">
              <GraduationCap className="mr-2 h-4 w-4 text-primary" />
              <span>Transform Your Career with Online Learning</span>
            </div>
            <h1 className="mb-6 text-4xl font-bold tracking-tight md:text-6xl">
              Learn New Skills,
              <br />
              <span className="gradient-text">Achieve Your Goals</span>
            </h1>
            <p className="mb-8 text-lg text-muted-foreground md:text-xl">
              Join thousands of learners worldwide. Access premium courses, earn certificates,
              and advance your career with our comprehensive learning platform.
            </p>
            <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
              <Button size="lg" asChild>
                <Link to="/subscription-plans">
                  Get Started
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/courses">Browse Courses</Link>
              </Button>
            </div>
          </div>
        </div>
        <div className="absolute inset-0 -z-10 bg-[url('https://miaoda-site-img.s3cdn.medo.dev/images/KLing_c80f20c5-cfd6-4ec8-abf3-1e38398984dc.jpg')] bg-cover bg-center opacity-5" />
      </section>

      <section className="py-16 bg-muted/50">
        <div className="container">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl font-bold text-primary md:text-4xl">{stat.value}</div>
                <div className="mt-2 text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
              Why Choose LearnHub?
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Everything you need to succeed in your learning journey
            </p>
          </div>
          <div className="grid gap-8 md:grid-cols-3">
            {features.map((feature) => (
              <Card key={feature.title} className="border-border shadow-card hover:shadow-hover transition-shadow">
                <CardHeader>
                  <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle>{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-gradient-card">
        <div className="container">
          <div className="mx-auto max-w-3xl">
            <Card className="border-border shadow-hover">
              <CardHeader className="text-center">
                <CardTitle className="text-3xl">Ready to Start Learning?</CardTitle>
                <CardDescription className="text-lg">
                  Choose a plan that works for you and unlock your potential
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-3 md:grid-cols-2">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-5 w-5 text-success mt-0.5" />
                    <span className="text-sm">Access to premium content</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-5 w-5 text-success mt-0.5" />
                    <span className="text-sm">Learn at your own pace</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-5 w-5 text-success mt-0.5" />
                    <span className="text-sm">Expert instructor support</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-5 w-5 text-success mt-0.5" />
                    <span className="text-sm">Lifetime access to courses</span>
                  </div>
                </div>
                <div className="pt-4 text-center">
                  <Button size="lg" asChild>
                    <Link to="/subscription-plans">
                      View Pricing Plans
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
