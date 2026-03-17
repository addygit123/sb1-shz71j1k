import { BookOpen, FileText, GraduationCap, Sparkles, Check } from 'lucide-react';

interface LandingProps {
  onNavigate: (view: 'login' | 'signup') => void;
}

export default function Landing({ onNavigate }: LandingProps) {

  const features = [
    {
      icon: FileText,
      title: 'Structured Answers',
      description: 'Get perfectly formatted answers ready for board and university exams',
    },
    {
      icon: GraduationCap,
      title: 'School vs College Mode',
      description: 'Tailored answers for Class 10-12 board exams or university examinations',
    },
    {
      icon: Sparkles,
      title: 'AI-Powered Generation',
      description: 'Advanced AI creates detailed, exam-ready answers in seconds',
    },
    {
      icon: BookOpen,
      title: 'Diagram Support',
      description: 'Request ASCII diagrams or detailed diagram descriptions with your answers',
    },
  ];

  const plans = [
    {
      name: 'Free',
      price: '₹0',
      duration: 'forever',
      features: [
        '2 free 2-mark answers',
        '2 free 5-mark answers',
        '2 free 10-mark answers',
        '20 answers per day',
        'School & College mode',
      ],
    },
    {
      name: 'Daily',
      price: '₹9',
      duration: 'per day',
      popular: true,
      features: [
        'Unlimited answer types',
        '20 answers per day',
        'School & College mode',
        'Diagram support',
        'Answer history',
      ],
    },
    {
      name: 'Weekly',
      price: '₹39',
      duration: 'per week',
      features: [
        'Unlimited answer types',
        '20 answers per day',
        'School & College mode',
        'Diagram support',
        'Answer history',
      ],
    },
    {
      name: 'Monthly',
      price: '₹99',
      duration: 'per month',
      features: [
        'Unlimited answer types',
        '20 answers per day',
        'School & College mode',
        'Diagram support',
        'Answer history',
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <BookOpen className="text-blue-600" size={32} />
              <h1 className="text-2xl font-bold text-gray-900">ExamAI</h1>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => onNavigate('login')}
                className="px-6 py-2 text-blue-600 hover:text-blue-700 font-medium"
              >
                Login
              </button>
              <button
                onClick={() => onNavigate('signup')}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Sign Up
              </button>
            </div>
          </div>
        </div>
      </nav>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h2 className="text-5xl font-bold text-gray-900 mb-6">
            AI-Powered Exam Notes Generator
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Generate structured, exam-ready answers for board exams and university
            examinations. Get perfect 2-mark, 5-mark, and 10-mark answers instantly.
          </p>
          <button
            onClick={() => onNavigate('signup')}
            className="px-8 py-4 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors font-semibold text-lg shadow-lg"
          >
            Start Free Trial
          </button>
          <p className="mt-4 text-gray-600">6 free answers to get started</p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 bg-white">
        <h3 className="text-3xl font-bold text-gray-900 text-center mb-12">
          Why Choose ExamAI?
        </h3>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className="p-6 border border-gray-200 rounded-lg hover:shadow-lg transition-shadow"
            >
              <feature.icon className="text-blue-600 mb-4" size={40} />
              <h4 className="text-xl font-semibold text-gray-900 mb-2">
                {feature.title}
              </h4>
              <p className="text-gray-600">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h3 className="text-3xl font-bold text-gray-900 text-center mb-4">
          Simple Pricing
        </h3>
        <p className="text-center text-gray-600 mb-12">
          Choose a plan that works for you
        </p>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {plans.map((plan, index) => (
            <div
              key={index}
              className={`p-6 border rounded-lg ${
                plan.popular
                  ? 'border-orange-500 shadow-xl scale-105'
                  : 'border-gray-200'
              } bg-white relative`}
            >
              {plan.popular && (
                <span className="absolute top-0 right-0 bg-orange-500 text-white text-xs px-3 py-1 rounded-bl-lg rounded-tr-lg font-semibold">
                  POPULAR
                </span>
              )}
              <h4 className="text-2xl font-bold text-gray-900 mb-2">
                {plan.name}
              </h4>
              <div className="mb-4">
                <span className="text-4xl font-bold text-gray-900">
                  {plan.price}
                </span>
                <span className="text-gray-600 ml-2">{plan.duration}</span>
              </div>
              <ul className="space-y-3 mb-6">
                {plan.features.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <Check className="text-green-600 flex-shrink-0 mt-0.5" size={18} />
                    <span className="text-gray-600 text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
              <button
                onClick={() => onNavigate('signup')}
                className={`w-full py-2 rounded-lg font-medium transition-colors ${
                  plan.popular
                    ? 'bg-orange-500 text-white hover:bg-orange-600'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                Get Started
              </button>
            </div>
          ))}
        </div>

        <div className="mt-12 bg-blue-50 p-8 rounded-lg">
          <h4 className="text-xl font-bold text-gray-900 mb-4 text-center">
            Need More Answers Today?
          </h4>
          <div className="flex justify-center gap-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-blue-600">₹5</p>
              <p className="text-gray-600">10 extra answers</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-blue-600">₹10</p>
              <p className="text-gray-600">20 extra answers</p>
            </div>
          </div>
          <p className="text-center text-gray-600 mt-4 text-sm">
            Top-up purchases valid for current day only
          </p>
        </div>
      </section>

    </div>
  );
}
