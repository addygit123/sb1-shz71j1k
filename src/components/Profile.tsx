import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Payment } from '../lib/supabase';
import { ArrowLeft, Mail, Calendar, CreditCard, LogOut, Pencil } from 'lucide-react';

interface ProfileProps {
  onBack: () => void;
}

export default function Profile({ onBack }: ProfileProps) {
  const { userProfile, signOut, refreshUserProfile } = useAuth();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [editingName, setEditingName] = useState(false);
  const [newName, setNewName] = useState(userProfile?.name || '');

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    if (!userProfile) return;

    const { data, error } = await supabase
      .from('payments')
      .select('*')
      .eq('user_id', userProfile.id)
      .order('created_at', { ascending: false })
      .limit(5);

    if (!error && data) {
      setPayments(data);
    }
  };

  const handleUpdateName = async () => {
    if (!userProfile || !newName.trim()) return;

    const { error } = await supabase
      .from('users')
      .update({ name: newName })
      .eq('id', userProfile.id);

    if (!error) {
      await refreshUserProfile();
      setEditingName(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatAmount = (amount: number) => {
    return `₹${(amount / 100).toFixed(2)}`;
  };

  const getPlanName = (planType: string) => {
    if (planType === 'day') return 'Daily Plan';
    if (planType === 'week') return 'Weekly Plan';
    if (planType === 'month') return 'Monthly Plan';
    if (planType === 'topup_10') return '10 Extra Answers';
    if (planType === 'topup_20') return '20 Extra Answers';
    return planType;
  };

  const isPaidUser =
    userProfile?.plan_type !== 'free' &&
    userProfile?.plan_expiry &&
    new Date(userProfile.plan_expiry) > new Date();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft size={20} />
            Back to Dashboard
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-sm p-8 mb-6">
          <div className="flex items-start gap-6">
            {userProfile?.avatar_url ? (
              <img
                src={userProfile.avatar_url}
                alt={userProfile.name}
                className="w-24 h-24 rounded-full"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-blue-600 flex items-center justify-center text-white text-3xl font-semibold">
                {userProfile?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
            )}

            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                {editingName ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      className="px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      onClick={handleUpdateName}
                      className="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => {
                        setEditingName(false);
                        setNewName(userProfile?.name || '');
                      }}
                      className="px-3 py-1 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 text-sm"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <>
                    <h2 className="text-2xl font-bold text-gray-900">
                      {userProfile?.name}
                    </h2>
                    <button
                      onClick={() => setEditingName(true)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <Pencil size={18} />
                    </button>
                  </>
                )}
              </div>

              <div className="space-y-2 text-gray-600">
                <div className="flex items-center gap-2">
                  <Mail size={16} />
                  <span>{userProfile?.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar size={16} />
                  <span>
                    Joined {userProfile?.created_at && formatDate(userProfile.created_at)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Plan Details</h3>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-600">Current Plan</p>
                <p className="text-xl font-semibold text-blue-600 capitalize">
                  {userProfile?.plan_type}
                </p>
              </div>
              {isPaidUser && userProfile?.plan_expiry && (
                <div>
                  <p className="text-sm text-gray-600">Expires On</p>
                  <p className="text-lg font-medium text-gray-900">
                    {formatDate(userProfile.plan_expiry)}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Usage Stats</h3>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-600">Daily Answers Used</p>
                <p className="text-xl font-semibold text-gray-900">
                  {userProfile?.daily_answers_used}/{userProfile?.daily_answers_cap}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Answers Generated</p>
                <p className="text-xl font-semibold text-gray-900">
                  {userProfile?.total_answers_generated}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <CreditCard size={20} />
            Payment History
          </h3>

          {payments.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No payments yet</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">
                      Date
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">
                      Plan
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">
                      Type
                    </th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-gray-600">
                      Amount
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((payment) => (
                    <tr key={payment.id} className="border-b border-gray-100">
                      <td className="py-3 px-4 text-sm text-gray-900">
                        {formatDate(payment.created_at)}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-900">
                        {getPlanName(payment.plan_type)}
                      </td>
                      <td className="py-3 px-4 text-sm">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            payment.payment_type === 'subscription'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-green-100 text-green-700'
                          }`}
                        >
                          {payment.payment_type}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm font-medium text-gray-900 text-right">
                        {formatAmount(payment.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <button
          onClick={signOut}
          className="w-full bg-red-600 text-white py-3 px-4 rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center gap-2 font-medium"
        >
          <LogOut size={20} />
          Logout
        </button>
      </div>
    </div>
  );
}
