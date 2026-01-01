import React, { useState } from 'react';
import { Question } from '../types';
import { Button } from './Button';
import { CheckCircle, XCircle, RotateCcw, Award, BookOpen, PenTool } from 'lucide-react';

interface ResultsProps {
  questions: Question[];
  userAnswers: Record<number, string | number>;
  onRetry: () => void;
}

export const Results: React.FC<ResultsProps> = ({ questions, userAnswers, onRetry }) => {
  const [filter, setFilter] = useState<'all' | 'mcq' | 'writing'>('all');

  // Separate questions by type
  const mcqQuestions = questions.filter(q => q.type === 'MCQ');
  const writingQuestions = questions.filter(q => q.type === 'WRITING');

  // Calculate MCQ Score
  const calculateMCQScore = () => {
    let correct = 0;
    mcqQuestions.forEach(q => {
      if (userAnswers[q.id] === q.correctAnswer) {
        correct++;
      }
    });
    return correct;
  };

  const score = calculateMCQScore();
  const maxScore = mcqQuestions.length;
  const percentage = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
  
  const filteredQuestions = questions.filter(q => {
    if (filter === 'mcq') return q.type === 'MCQ';
    if (filter === 'writing') return q.type === 'WRITING';
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        
        {/* Score Card */}
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden mb-10 text-center relative">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>
          <div className="p-10 md:p-14">
            <div className="inline-flex items-center justify-center p-4 bg-indigo-50 rounded-full mb-6">
              <Award className="w-12 h-12 text-indigo-600" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">Exam Completed!</h1>
            <p className="text-slate-600 text-lg mb-8">
              {mcqQuestions.length > 0 
                ? `You scored ${score} out of ${maxScore} on the Multiple Choice section.`
                : "Writing section completed. Please review your answers below."}
            </p>
            
            {mcqQuestions.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto mb-8">
                <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
                  <div className="text-4xl font-bold text-indigo-600 mb-1">{percentage}%</div>
                  <div className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Accuracy</div>
                </div>
                <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
                  <div className="text-4xl font-bold text-green-600 mb-1">{score}</div>
                  <div className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Correct</div>
                </div>
                <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
                  <div className="text-4xl font-bold text-red-500 mb-1">{maxScore - score}</div>
                  <div className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Incorrect</div>
                </div>
              </div>
            )}

            <Button onClick={onRetry} size="lg" className="shadow-lg shadow-indigo-200">
              <RotateCcw className="w-5 h-5 mr-2" />
              Start New Exam
            </Button>
          </div>
        </div>

        {/* Review Section */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-slate-800">Review Answers</h2>
          <div className="flex gap-2 bg-white p-1 rounded-lg border border-slate-200 shadow-sm">
            {(['all', 'mcq', 'writing'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                  filter === f 
                    ? 'bg-indigo-600 text-white shadow-sm' 
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                {f === 'mcq' ? 'MCQ' : f === 'writing' ? 'Writing' : 'All Questions'}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          {filteredQuestions.map((q) => {
            const userAnswer = userAnswers[q.id];

            if (q.type === 'WRITING') {
              return (
                <div key={q.id} className="bg-white rounded-xl shadow-sm border-l-4 border-l-purple-500 p-6">
                   <div className="flex items-start gap-3 mb-4">
                     <span className="font-mono text-sm text-slate-400 mt-1">#{q.id + 1}</span>
                     <div className="flex-1">
                       <span className="text-xs font-bold text-purple-600 uppercase tracking-wider mb-1 block">Writing Question</span>
                       <h3 className="text-lg font-medium text-slate-900">{q.question}</h3>
                     </div>
                   </div>

                   <div className="space-y-4">
                     <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                       <h4 className="text-sm font-semibold text-slate-500 mb-2 uppercase">Your Answer</h4>
                       <p className="text-slate-800 whitespace-pre-wrap">{userAnswer || <span className="text-slate-400 italic">No answer provided.</span>}</p>
                     </div>
                     
                     <div className="bg-green-50 p-4 rounded-lg border border-green-100">
                       <h4 className="text-sm font-semibold text-green-700 mb-2 uppercase flex items-center">
                         <BookOpen className="w-4 h-4 mr-2" />
                         Model Answer / Key Points
                       </h4>
                       <p className="text-green-900 whitespace-pre-wrap">{q.modelAnswer}</p>
                     </div>
                   </div>
                </div>
              );
            }

            // MCQ Logic
            const isCorrect = userAnswer === q.correctAnswer;
            const isSkipped = userAnswer === undefined;
            const options = q.options || [];

            return (
              <div 
                key={q.id} 
                className={`bg-white rounded-xl shadow-sm border-l-4 p-6 ${
                  isCorrect ? 'border-l-green-500' : 'border-l-red-500'
                }`}
              >
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="flex gap-3">
                    <span className="font-mono text-sm text-slate-400 mt-1">#{q.id + 1}</span>
                    <h3 className="text-lg font-medium text-slate-900">{q.question}</h3>
                  </div>
                  {isCorrect ? (
                    <span className="flex items-center text-green-600 bg-green-50 px-3 py-1 rounded-full text-sm font-medium">
                      <CheckCircle className="w-4 h-4 mr-1.5" /> Correct
                    </span>
                  ) : (
                    <span className="flex items-center text-red-600 bg-red-50 px-3 py-1 rounded-full text-sm font-medium flex-shrink-0">
                      <XCircle className="w-4 h-4 mr-1.5" /> {isSkipped ? 'Skipped' : 'Incorrect'}
                    </span>
                  )}
                </div>

                <div className="grid gap-3 md:grid-cols-2 mb-4">
                  {options.map((option, idx) => {
                    const isSelected = userAnswer === idx;
                    const isTarget = q.correctAnswer === idx;
                    
                    let style = "border-slate-200 bg-white text-slate-600";
                    if (isTarget) style = "border-green-200 bg-green-50 text-green-900 font-medium";
                    else if (isSelected && !isCorrect) style = "border-red-200 bg-red-50 text-red-900";
                    
                    return (
                      <div 
                        key={idx} 
                        className={`p-3 rounded-lg border ${style} text-sm flex items-center gap-3 transition-colors`}
                      >
                         <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs border ${
                           isTarget ? 'border-green-600 text-green-600' : 
                           (isSelected && !isCorrect) ? 'border-red-500 text-red-500' : 'border-slate-300 text-slate-400'
                         }`}>
                           {String.fromCharCode(65 + idx)}
                         </div>
                         {option}
                         {isTarget && <CheckCircle className="w-4 h-4 text-green-600 ml-auto" />}
                         {isSelected && !isCorrect && <XCircle className="w-4 h-4 text-red-500 ml-auto" />}
                      </div>
                    );
                  })}
                </div>

                <div className="bg-slate-50 rounded-lg p-4 text-sm text-slate-700 flex gap-3">
                  <BookOpen className="w-5 h-5 text-indigo-500 flex-shrink-0" />
                  <div>
                    <span className="font-semibold text-indigo-900 block mb-1">Explanation</span>
                    {q.explanation}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filteredQuestions.length === 0 && (
          <div className="text-center py-20 bg-white rounded-xl border border-dashed border-slate-300">
            <p className="text-slate-500">No questions match this filter.</p>
          </div>
        )}
      </div>
    </div>
  );
};
