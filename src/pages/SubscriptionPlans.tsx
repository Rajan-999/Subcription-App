import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Check, Sparkles, Crown, Zap } from 'lucide-react';
import { getSubscriptionPlans, createCheckoutSession } from '@/db/api';
import type { SubscriptionPlan } from '@/types';
import { toast } from 'sonner';

const planIcons = {
  'Free Plan': Zap,
  'Basic Plan': Sparkles,
  'Premium Plan': Crown,
};

export default function SubscriptionPlans() {
  const { user, subscription } = useAuth();
  const navigate = useNavigate();
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingPlanId, setProcessingPlanId] = useState<string | null>(null);

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    try {
      const data = await getSubscriptionPlans();
      setPlans(data);
    } catch (error) {
      console.error('Failed to load plans:', error);
      toast.error('Failed to load subscription plans');
    } finally {
      setLoading(false);
    }
  };

  const handleSubscribe = async (plan: SubscriptionPlan) => {
    if (!user) {
      navigate('/login', { state: { from: '/subscription-plans' } });
      return;
    }

    if (plan.price === 0) {
      toast.info('You already have access to free content');
      navigate('/courses');
      return;
    }

    setProcessingPlanId(plan.id);

    try {
      const response = await createCheckoutSession(plan.id);
      
      if (response.data?.url) {
        window.open(response.data.url, '_blank');
      } else {
        throw new Error('Failed to create checkout session');
      }
    } catch (error: any) {
      console.error('Checkout error:', error);
      toast.error(error.message || 'Failed to initiate payment');
    } finally {
      setProcessingPlanId(null);
    }
  };

  const isCurrentPlan = (planId: string) => {
    return subscription?.plan_id === planId && subscription?.status === 'active';
  };

  if (loading) {
    return (
      <div className="container py-12">
        <div className="grid gap-8 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="h-40 bg-muted" />
              <CardContent className="h-64 bg-muted/50" />
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container py-12">
      <div className="mx-auto max-w-5xl text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight mb-4">
          Choose Your <span className="gradient-text">Learning Plan</span>
        </h1>
        <p className="text-lg text-muted-foreground">
          Select the perfect plan for your learning goals. Upgrade or downgrade anytime.
        </p>
      </div>

      <div className="grid gap-8 md:grid-cols-3 max-w-6xl mx-auto">
        {plans.map((plan) => {
          const Icon = planIcons[plan.name as keyof typeof planIcons] || Zap;
          const isPopular = plan.name === 'Basic Plan';
          const isPremium = plan.name === 'Premium Plan';
          const isCurrent = isCurrentPlan(plan.id);

          return (
            <Card
              key={plan.id}
              className={`relative flex flex-col shadow-card hover:shadow-hover transition-all ${
                isPremium ? 'border-primary border-2' : ''
              }`}
            >
              {isPopular && (
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary">
                  Most Popular
                </Badge>
              )}
              {isPremium && (
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-secondary">
                  Best Value
                </Badge>
              )}

              <CardHeader className="text-center pb-8">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-card">
                  <Icon className="h-8 w-8 text-primary" />
                </div>
                <CardTitle className="text-2xl">{plan.name}</CardTitle>
                <div className="mt-4">
                  <span className="text-4xl font-bold">₹{plan.price}</span>
                  {plan.price > 0 && (
                    <span className="text-muted-foreground">/month</span>
                  )}
                </div>
              </CardHeader>

              <CardContent className="flex-1">
                <ul className="space-y-3">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <Check className="h-5 w-5 text-success shrink-0 mt-0.5" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>

              <CardFooter>
                <Button
                  className="w-full"
                  variant={isPremium ? 'default' : 'outline'}
                  onClick={() => handleSubscribe(plan)}
                  disabled={isCurrent || processingPlanId === plan.id}
                >
                  {isCurrent
                    ? 'Current Plan'
                    : processingPlanId === plan.id
                    ? 'Processing...'
                    : plan.price === 0
                    ? 'Get Started'
                    : 'Subscribe Now'}
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>

      <div className="mt-12 text-center">
        <p className="text-sm text-muted-foreground">
          All plans include access to our learning platform. Cancel anytime.
        </p>
      </div>
    </div>
  );
}
