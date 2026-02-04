import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle2, Loader2, XCircle, CreditCard } from 'lucide-react';
import { verifyPayment } from '@/db/api';
import { useAuth } from '@/contexts/AuthContext';

interface PaymentData {
  verified?: boolean;
  status?: string;
  paymentMethodType?: string;
  amount?: number;
  currency?: string;
  customerEmail?: string;
  customerName?: string;
}

export default function PaymentSuccess() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { refreshSubscription } = useAuth();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Verifying your payment...');
  const [paymentData, setPaymentData] = useState<PaymentData | null>(null);

  useEffect(() => {
    const sessionId = searchParams.get('session_id');
    
    if (!sessionId) {
      setStatus('error');
      setMessage('Invalid payment session');
      return;
    }

    verifyPaymentStatus(sessionId);
  }, [searchParams]);

  const verifyPaymentStatus = async (sessionId: string) => {
    try {
      const response = await verifyPayment(sessionId);
      console.log('Payment verification response:', response);

      if (response.data?.verified && response.data?.status === 'paid') {
        setStatus('success');
        setMessage('Payment successful! Your subscription is now active.');
        console.log('Setting payment data:', response.data);
        setPaymentData(response.data);
        await refreshSubscription();
      } else {
        setStatus('error');
        setMessage('Payment verification failed. Please contact support.');
      }
    } catch (error: any) {
      console.error('Payment verification error:', error);
      setStatus('error');
      setMessage(error.message || 'Failed to verify payment');
    }
  };

  const formatAmount = (amount?: number, currency?: string) => {
    if (!amount) return '';
    return `${currency || 'INR'} ${(amount / 100).toFixed(2)}`;
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-background p-4">
      <Card className="w-full max-w-md shadow-hover">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
            {status === 'loading' && <Loader2 className="h-8 w-8 animate-spin text-primary" />}
            {status === 'success' && <CheckCircle2 className="h-8 w-8 text-success" />}
            {status === 'error' && <XCircle className="h-8 w-8 text-destructive" />}
          </div>
          <CardTitle className="text-2xl">
            {status === 'loading' && 'Processing Payment'}
            {status === 'success' && 'Payment Successful!'}
            {status === 'error' && 'Payment Failed'}
          </CardTitle>
          <CardDescription>{message}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {status === 'success' && (
            <>
              <div className="rounded-lg bg-success/10 p-4 text-center">
                <p className="text-sm text-success">
                  Your subscription has been activated. You now have access to all premium features!
                </p>
              </div>

              {/* Payment Details Section */}
              {paymentData && (
                <div className="space-y-3 rounded-lg border border-border/50 p-4 bg-muted/30">
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-4 w-4 text-primary" />
                    <span className="text-sm font-medium">Payment Details</span>
                  </div>
                  
                  {paymentData.paymentMethodType && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Payment Method:</span>
                      <span className="font-medium">{paymentData.paymentMethodType}</span>
                    </div>
                  )}
                  
                  {paymentData.amount && paymentData.currency && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Amount Paid:</span>
                      <span className="font-medium">{formatAmount(paymentData.amount, paymentData.currency)}</span>
                    </div>
                  )}

                  {paymentData.customerEmail && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Email:</span>
                      <span className="font-medium truncate">{paymentData.customerEmail}</span>
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-col gap-2">
                <Button onClick={() => navigate('/dashboard')}>
                  Go to Dashboard
                </Button>
                <Button variant="outline" onClick={() => navigate('/courses')}>
                  Browse Courses
                </Button>
              </div>
            </>
          )}

          {status === 'error' && (
            <div className="flex flex-col gap-2">
              <Button onClick={() => navigate('/subscription-plans')}>
                Try Again
              </Button>
              <Button variant="outline" onClick={() => navigate('/')}>
                Go Home
              </Button>
            </div>
          )}

          {status === 'loading' && (
            <div className="text-center text-sm text-muted-foreground">
              Please wait while we confirm your payment...
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
