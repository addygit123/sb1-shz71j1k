import { Answer } from '../lib/supabase';
import { Clock } from 'lucide-react';

interface AnswerHistoryProps {
  answers: Answer[];
}

export default function AnswerHistory({ answers }: AnswerHistoryProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
        <Clock size={20} />
        Recent Answers
      </h3>

      {answers.length === 0 ? (
        <p className="text-gray-500 text-sm text-center py-8">
          No answers generated yet
        </p>
      ) : (
        <div className="space-y-4">
          {answers.map((answer) => (
            <div
              key={answer.id}
              className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-2">
                <h4 className="font-semibold text-gray-900 text-sm line-clamp-1">
                  {answer.topic}
                </h4>
                <span
                  className={`px-2 py-0.5 rounded text-xs font-medium flex-shrink-0 ml-2 ${
                    answer.education_level === 'school'
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-green-100 text-green-700'
                  }`}
                >
                  {answer.education_level === 'school' ? 'School' : 'College'}
                </span>
              </div>

              <p className="text-xs text-gray-600 mb-1">{answer.subject}</p>

              <div className="flex items-center justify-between text-xs text-gray-500 mt-2">
                <span className="font-medium">
                  {answer.answer_type === '2mark'
                    ? '2 Marks'
                    : answer.answer_type === '5mark'
                    ? '5 Marks'
                    : '10 Marks'}
                </span>
                <span>{formatDate(answer.created_at)}</span>
              </div>

              {answer.include_diagram && (
                <span className="inline-block mt-2 text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded">
                  With Diagram
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
