import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { X, CreditCard } from 'lucide-react';

interface PaymentModalProps {
  type: 'subscription' | 'topup';
  onClose: () => void;
}

declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function PaymentModal({ type, onClose }: PaymentModalProps) {
  const { userProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const subscriptionPlans = [
    { id: 'day', name: 'Daily Plan', price: 9, amount: 900, duration: '1 day' },
    { id: 'week', name: 'Weekly Plan', price: 39, amount: 3900, duration: '7 days' },
    { id: 'month', name: 'Monthly Plan', price: 99, amount: 9900, duration: '30 days' },
  ];

  const topupPlans = [
    { id: 'topup_10', name: '10 Extra Answers', price: 5, amount: 500 },
    { id: 'topup_20', name: '20 Extra Answers', price: 10, amount: 1000 },
  ];

  const plans = type === 'subscription' ? subscriptionPlans : topupPlans;

  const handlePayment = async (planId: string, amount: number) => {
    setError('');
    setLoading(true);

    try {
      if (!window.Razorpay) {
        setError('Razorpay SDK not loaded. Please refresh the page.');
        setLoading(false);
        return;
      }

      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        setError('Please log in to make a payment');
        setLoading(false);
        return;
      }

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID as string,
        amount: amount,
        currency: 'INR',
        name: 'ExamAI',
        description: plans.find((p) => p.id === planId)?.name || '',
        handler: async function (response: any) {
          try {
            const paymentResponse = await fetch(
              `${import.meta.env.VITE_SUPABASE_URL as string}/functions/v1/process-payment`,
              {
                method: 'POST',
                headers: {
                  'Authorization': `Bearer ${session.access_token}`,
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_order_id: response.razorpay_order_id || '',
                  razorpay_signature: response.razorpay_signature || '',
                  planType: planId,
                  amount: amount,
                  paymentType: type,
                }),
              }
            );

            const result = await paymentResponse.json();

            if (!paymentResponse.ok) {
              throw new Error(result.error || 'Payment verification failed');
            }

            alert('Payment successful! Your plan has been activated.');
            onClose();
          } catch (err: any) {
            setError(err.message);
            setLoading(false);
          }
        },
        prefill: {
          name: userProfile?.name,
          email: userProfile?.email,
        },
        theme: {
          color: '#2563eb',
        },
        modal: {
          ondismiss: function () {
            setLoading(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
          <h3 className="text-xl font-bold text-gray-900">
            {type === 'subscription' ? 'Choose Your Plan' : 'Buy Extra Answers'}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-6">
          {error && (
            <div className="mb-4 bg-red-50 text-red-700 p-4 rounded-lg">
              {error}
            </div>
          )}

          <div className="grid gap-4">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className="border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="text-lg font-bold text-gray-900">
                      {plan.name}
                    </h4>
                    {type === 'subscription' && 'duration' in plan && (
                      <p className="text-sm text-gray-600">Valid for {(plan as any).duration}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold text-blue-600">
                      ₹{plan.price}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => handlePayment(plan.id, plan.amount)}
                  disabled={loading}
                  className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 font-medium"
                >
                  <CreditCard size={20} />
                  {loading ? 'Processing...' : 'Pay Now'}
                </button>
              </div>
            ))}
          </div>

          {type === 'subscription' && (
            <div className="mt-6 bg-blue-50 p-4 rounded-lg">
              <p className="text-sm text-blue-900 font-medium mb-2">
                Benefits of upgrading:
              </p>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Unlimited 2-mark, 5-mark, and 10-mark answers</li>
                <li>• 20 answers per day</li>
                <li>• Both School and College modes</li>
                <li>• Diagram support</li>
                <li>• Answer history</li>
              </ul>
            </div>
          )}

          {type === 'topup' && (
            <div className="mt-6 bg-orange-50 p-4 rounded-lg">
              <p className="text-sm text-orange-900 font-medium mb-2">
                Note:
              </p>
              <p className="text-sm text-orange-800">
                Top-up purchases are valid for today only and will reset at midnight.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
