import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Answer } from '../lib/supabase';
import { BookOpen, Sparkles, Copy, CreditCard, Loader as Loader2 } from 'lucide-react';
import AnswerHistory from './AnswerHistory';
import Profile from './Profile';
import PaymentModal from './PaymentModal';

export default function Dashboard() {
  const { userProfile, refreshUserProfile } = useAuth();
  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');
  const [answerType, setAnswerType] = useState<'2mark' | '5mark' | '10mark'>('2mark');
  const [educationLevel, setEducationLevel] = useState<'school' | 'college'>('school');
  const [includeDiagram, setIncludeDiagram] = useState(false);
  const [loading, setLoading] = useState(false);
  const [generatedAnswer, setGeneratedAnswer] = useState('');
  const [error, setError] = useState('');
  const [showProfile, setShowProfile] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [paymentType, setPaymentType] = useState<'subscription' | 'topup'>('subscription');
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (userProfile) {
      fetchAnswers();
    }
  }, [userProfile]);

  const fetchAnswers = async () => {
    if (!userProfile) return;

    const { data, error } = await supabase
      .from('answers')
      .select('*')
      .eq('user_id', userProfile.id)
      .order('created_at', { ascending: false })
      .limit(5);

    if (!error && data) {
      setAnswers(data);
    }
  };

  const handleGenerateAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setGeneratedAnswer('');
    setLoading(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        setError('Please log in to generate answers');
        setLoading(false);
        return;
      }

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL as string}/functions/v1/generate-answer`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            subject,
            topic,
            answerType,
            educationLevel,
            includeDiagram,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        if (result.error === 'FREE_LIMIT_REACHED') {
          setError(result.message);
          setShowPayment(true);
          setPaymentType('subscription');
        } else if (result.error === 'DAILY_LIMIT_REACHED') {
          setError(result.message);
          setShowPayment(true);
          setPaymentType('topup');
        } else {
          setError(result.error || 'Failed to generate answer');
        }
        setLoading(false);
        return;
      }

      setGeneratedAnswer(result.answer);
      await refreshUserProfile();
      await fetchAnswers();
    } catch (err: any) {
      setError('Network error. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyAnswer = () => {
    navigator.clipboard.writeText(generatedAnswer);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getFreeRemaining = (type: string) => {
    if (!userProfile) return 0;
    const freeLimit = 2;

    if (type === '2mark') {
      return Math.max(0, freeLimit - userProfile.searches_2mark);
    } else if (type === '5mark') {
      return Math.max(0, freeLimit - userProfile.searches_5mark);
    } else {
      return Math.max(0, freeLimit - userProfile.searches_10mark);
    }
  };

  const isPaidUser = userProfile?.plan_type !== 'free' &&
    userProfile?.plan_expiry &&
    new Date(userProfile.plan_expiry) > new Date();

  const dailyRemaining = userProfile
    ? userProfile.daily_answers_cap - userProfile.daily_answers_used
    : 0;

  if (showProfile) {
    return <Profile onBack={() => setShowProfile(false)} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <BookOpen className="text-blue-600" size={32} />
              <h1 className="text-2xl font-bold text-gray-900">ExamAI</h1>
            </div>
            <div className="flex items-center gap-4">
              {!isPaidUser && (
                <button
                  onClick={() => {
                    setShowPayment(true);
                    setPaymentType('subscription');
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors font-medium"
                >
                  <CreditCard size={18} />
                  Upgrade
                </button>
              )}
              <button
                onClick={() => setShowProfile(true)}
                className="flex items-center gap-2 hover:bg-gray-100 rounded-lg p-2"
              >
                {userProfile?.avatar_url ? (
                  <img
                    src={userProfile.avatar_url}
                    alt={userProfile.name}
                    className="w-8 h-8 rounded-full"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-semibold">
                    {userProfile?.name?.charAt(0).toUpperCase() || 'U'}
                  </div>
                )}
                <span className="font-medium text-gray-700 hidden sm:block">
                  {userProfile?.name}
                </span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back, {userProfile?.name}!
          </h2>
          <div className="flex flex-wrap gap-4 mt-4">
            <div className="bg-white px-4 py-2 rounded-lg shadow-sm border border-gray-200">
              <p className="text-sm text-gray-600">Daily Answers</p>
              <p className="text-2xl font-bold text-blue-600">
                {dailyRemaining}/{userProfile?.daily_answers_cap}
              </p>
            </div>
            <div className="bg-white px-4 py-2 rounded-lg shadow-sm border border-gray-200">
              <p className="text-sm text-gray-600">Total Generated</p>
              <p className="text-2xl font-bold text-gray-900">
                {userProfile?.total_answers_generated}
              </p>
            </div>
            <div className="bg-white px-4 py-2 rounded-lg shadow-sm border border-gray-200">
              <p className="text-sm text-gray-600">Plan</p>
              <p className="text-2xl font-bold text-orange-600 capitalize">
                {userProfile?.plan_type}
              </p>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                Generate Answer
              </h3>

              {!isPaidUser && (
                <div className="mb-4 bg-blue-50 p-4 rounded-lg">
                  <p className="text-sm font-medium text-blue-900 mb-2">
                    Free Tier Remaining:
                  </p>
                  <div className="flex gap-4 text-sm">
                    <span className="text-blue-700">
                      2-mark: {getFreeRemaining('2mark')}/2
                    </span>
                    <span className="text-blue-700">
                      5-mark: {getFreeRemaining('5mark')}/2
                    </span>
                    <span className="text-blue-700">
                      10-mark: {getFreeRemaining('10mark')}/2
                    </span>
                  </div>
                </div>
              )}

              {error && (
                <div className="mb-4 bg-red-50 text-red-700 p-4 rounded-lg">
                  {error}
                </div>
              )}

              <form onSubmit={handleGenerateAnswer} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Subject
                  </label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g., Physics"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Topic
                  </label>
                  <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="e.g., Newton's Laws of Motion"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Answer Type
                  </label>
                  <div className="flex gap-4">
                    {(['2mark', '5mark', '10mark'] as const).map((type) => (
                      <label
                        key={type}
                        className="flex items-center cursor-pointer"
                      >
                        <input
                          type="radio"
                          name="answerType"
                          value={type}
                          checked={answerType === type}
                          onChange={(e) =>
                            setAnswerType(e.target.value as typeof type)
                          }
                          className="mr-2"
                        />
                        <span className="text-gray-700">
                          {type === '2mark'
                            ? '2 Marks'
                            : type === '5mark'
                            ? '5 Marks'
                            : '10 Marks'}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Education Level
                  </label>
                  <div className="flex gap-4">
                    {(['school', 'college'] as const).map((level) => (
                      <label
                        key={level}
                        className="flex items-center cursor-pointer"
                      >
                        <input
                          type="radio"
                          name="educationLevel"
                          value={level}
                          checked={educationLevel === level}
                          onChange={(e) =>
                            setEducationLevel(e.target.value as typeof level)
                          }
                          className="mr-2"
                        />
                        <span className="text-gray-700 capitalize">{level}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="diagram"
                    checked={includeDiagram}
                    onChange={(e) => setIncludeDiagram(e.target.checked)}
                    className="mr-2"
                  />
                  <label htmlFor="diagram" className="text-sm text-gray-700">
                    Include diagram description
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 font-medium"
                >
                  {loading ? (
                    <>
                      <Loader2 className="animate-spin" size={20} />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles size={20} />
                      Generate Answer
                    </>
                  )}
                </button>
              </form>

              {generatedAnswer && (
                <div className="mt-6">
                  <div className="flex justify-between items-center mb-3">
                    <h4 className="text-lg font-semibold text-gray-900">
                      Generated Answer
                    </h4>
                    <div className="flex gap-2">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          educationLevel === 'school'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-green-100 text-green-700'
                        }`}
                      >
                        {educationLevel === 'school' ? 'School' : 'College'}
                      </span>
                      <button
                        onClick={handleCopyAnswer}
                        className="flex items-center gap-1 px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm text-gray-700 transition-colors"
                      >
                        <Copy size={14} />
                        {copied ? 'Copied!' : 'Copy'}
                      </button>
                    </div>
                  </div>
                  <div className="bg-gray-50 p-6 rounded-lg border border-gray-200 whitespace-pre-wrap">
                    {generatedAnswer}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-1">
            <AnswerHistory answers={answers} />
          </div>
        </div>
      </div>

      {showPayment && (
        <PaymentModal
          type={paymentType}
          onClose={() => {
            setShowPayment(false);
            refreshUserProfile();
          }}
        />
      )}
    </div>
  );
}
