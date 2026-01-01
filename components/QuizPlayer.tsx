import React, { useState, useEffect } from 'react';
import { Question } from '../types';
import { Button } from './Button';
import { ChevronLeft, ChevronRight, Clock, PenTool } from 'lucide-react';

interface QuizPlayerProps {
  questions: Question[];
  onComplete: (userAnswers: Record<number, string | number>) => void;
  onExit: () => void;
}

export const QuizPlayer: React.FC<QuizPlayerProps> = ({ questions, onComplete, onExit }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string | number>>({});
  const [startTime] = useState(Date.now());
  const [elapsed, setElapsed] = useState(0);

  const currentQuestion = questions[currentIndex];
  const isLastQuestion = currentIndex === questions.length - 1;
  
  // Check if current question has a valid answer
  const hasAnswer = answers[currentQuestion.id] !== undefined && answers[currentQuestion.id] !== "";

  useEffect(() => {
    const timer = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, [startTime]);

  const handleMCQSelect = (optionIndex: number) => {
    setAnswers(prev => ({
      ...prev,
      [currentQuestion.id]: optionIndex
    }));
  };

  const handleWritingChange = (text: string) => {
    setAnswers(prev => ({
      ...prev,
      [currentQuestion.id]: text
    }));
  };

  const handleNext = () => {
    if (isLastQuestion) {
      onComplete(answers);
    } else {
      setCurrentIndex(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    setCurrentIndex(prev => Math.max(0, prev - 1));
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = ((currentIndex + 1) / questions.length) * 100;
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="flex flex-col h-screen max-h-screen overflow-hidden bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shadow-sm z-10">
        <div className="flex items-center gap-4">
          <Button variant="secondary" size="sm" onClick={onExit}>Exit Exam</Button>
          <div className="h-6 w-px bg-slate-300"></div>
          <span className="font-bold text-slate-700">Question {currentIndex + 1} <span className="text-slate-400 font-normal">/ {questions.length}</span></span>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="flex flex-col items-end">
             <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">Progress</span>
             <div className="w-32 h-2 bg-slate-100 rounded-full mt-1">
               <div className="h-full bg-indigo-600 rounded-full transition-all duration-300" style={{ width: `${(answeredCount / questions.length) * 100}%` }}></div>
             </div>
          </div>
          <div className="flex items-center gap-2 text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-full font-mono font-medium">
            <Clock className="w-4 h-4" />
            {formatTime(elapsed)}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-8">
        <div className="max-w-4xl mx-auto">
          {/* Question Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 mb-6">
            <div className="flex items-center gap-2 mb-6">
              <span className={`text-xs font-bold px-2 py-1 rounded uppercase tracking-wider ${
                currentQuestion.type === 'MCQ' ? 'bg-indigo-100 text-indigo-700' : 'bg-purple-100 text-purple-700'
              }`}>
                {currentQuestion.type === 'MCQ' ? 'Multiple Choice' : 'Writing Response'}
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-semibold text-slate-800 leading-relaxed mb-8">
              {currentQuestion.question}
            </h2>

            {currentQuestion.type === 'MCQ' && currentQuestion.options ? (
              <div className="space-y-3">
                {currentQuestion.options.map((option, idx) => {
                  const isSelected = answers[currentQuestion.id] === idx;
                  
                  return (
                    <button
                      key={idx}
                      onClick={() => handleMCQSelect(idx)}
                      className={`
                        w-full text-left p-5 rounded-xl border-2 transition-all flex items-start gap-4 group
                        ${isSelected 
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-900 shadow-md' 
                          : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50 text-slate-700'}
                      `}
                    >
                      <div className={`
                        w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5
                        ${isSelected ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300 text-transparent group-hover:border-indigo-400'}
                      `}>
                        <div className="w-2 h-2 rounded-full bg-current"></div>
                      </div>
                      <span className="text-lg">{option}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-4">
                <label className="block text-sm font-medium text-slate-700 mb-2">Your Answer</label>
                <div className="relative">
                  <textarea
                    value={(answers[currentQuestion.id] as string) || ''}
                    onChange={(e) => handleWritingChange(e.target.value)}
                    className="w-full min-h-[200px] p-4 rounded-xl border border-slate-300 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors text-lg"
                    placeholder="Type your answer here..."
                  />
                  <div className="absolute bottom-4 right-4 text-slate-400">
                    <PenTool className="w-5 h-5" />
                  </div>
                </div>
                <p className="text-sm text-slate-500 italic">
                  Note: Writing questions are self-evaluated at the end of the exam.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer Controls */}
      <footer className="bg-white border-t border-slate-200 p-6 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-10">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Button 
            variant="secondary" 
            onClick={handlePrev} 
            disabled={currentIndex === 0}
            className="w-32"
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            Previous
          </Button>

          {isLastQuestion ? (
             <Button 
               variant="primary" 
               onClick={handleNext} 
               className="w-32 bg-green-600 hover:bg-green-700 focus:ring-green-500"
               // Allow submit if MCQ answered, or if Writing (even if empty, they can submit empty)
               disabled={currentQuestion.type === 'MCQ' && !hasAnswer}
             >
               Submit
             </Button>
          ) : (
            <Button 
              variant="primary" 
              onClick={handleNext} 
              className="w-32"
            >
              Next
              <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          )}
        </div>
      </footer>
    </div>
  );
};
