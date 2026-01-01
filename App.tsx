import React, { useState } from 'react';
import { AppStatus, Question } from './types';
import { generateExam } from './services/geminiService';
import { FileUpload } from './components/FileUpload';
import { QuizPlayer } from './components/QuizPlayer';
import { Results } from './components/Results';
import { Brain, Sparkles } from 'lucide-react';

const App: React.FC = () => {
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [userAnswers, setUserAnswers] = useState<Record<number, string | number>>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loadingStatus, setLoadingStatus] = useState<string>("");

  const handleFileSelect = async (file: File, mcqCount: number, writingCount: number) => {
    setStatus(AppStatus.GENERATING);
    setLoadingStatus("Preparing file...");
    setErrorMsg(null);

    try {
      // Convert file to base64
      const reader = new FileReader();
      reader.onload = async () => {
        const base64String = (reader.result as string).split(',')[1];
        
        try {
          const generatedQuestions = await generateExam(
            base64String, 
            file.type, 
            mcqCount, 
            writingCount, 
            (msg) => {
              setLoadingStatus(msg);
            }
          );
          
          if (generatedQuestions.length === 0) {
            throw new Error("No questions were generated. Please try a different file.");
          }

          setQuestions(generatedQuestions);
          setStatus(AppStatus.TAKING_EXAM);
        } catch (err: any) {
          console.error(err);
          setErrorMsg(err.message || "Failed to generate exam");
          setStatus(AppStatus.ERROR);
        }
      };
      
      reader.onerror = () => {
        setErrorMsg("Failed to read file");
        setStatus(AppStatus.ERROR);
      };
      
      reader.readAsDataURL(file);
      
    } catch (e: any) {
      setErrorMsg("An unexpected error occurred");
      setStatus(AppStatus.ERROR);
    }
  };

  const handleQuizComplete = (answers: Record<number, string | number>) => {
    setUserAnswers(answers);
    setStatus(AppStatus.COMPLETED);
  };

  const handleRetry = () => {
    setQuestions([]);
    setUserAnswers({});
    setStatus(AppStatus.IDLE);
    setErrorMsg(null);
  };

  const handleExit = () => {
    if (window.confirm("Are you sure you want to exit? All progress will be lost.")) {
      handleRetry();
    }
  };

  // Render Logic
  
  if (status === AppStatus.TAKING_EXAM) {
    return (
      <QuizPlayer 
        questions={questions} 
        onComplete={handleQuizComplete} 
        onExit={handleExit}
      />
    );
  }

  if (status === AppStatus.COMPLETED) {
    return (
      <Results 
        questions={questions} 
        userAnswers={userAnswers} 
        onRetry={handleRetry} 
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900">
      
      {/* Hero / Landing */}
      <div className="flex-1 flex flex-col">
        <nav className="px-6 py-6 flex justify-between items-center max-w-7xl mx-auto w-full">
          <div className="flex items-center gap-2 text-indigo-600">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900">ExamGenius AI</span>
          </div>
          <a href="https://github.com/google/gemini-api-cookbook" target="_blank" rel="noreferrer" className="text-sm font-medium text-slate-500 hover:text-indigo-600 transition-colors">
            Powered by Gemini 1.5
          </a>
        </nav>

        <main className="flex-1 flex flex-col items-center justify-center p-6 relative overflow-hidden">
          {/* Decorative background elements */}
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-indigo-200/30 rounded-full blur-3xl -z-10 animate-blob"></div>
          <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-purple-200/30 rounded-full blur-3xl -z-10 animate-blob animation-delay-2000"></div>

          <div className="max-w-3xl w-full text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-sm font-medium mb-6 border border-indigo-100">
              <Sparkles className="w-4 h-4" />
              <span>Generates Custom Exams Instantly</span>
            </div>
            <h1 className="text-4xl sm:text-6xl font-extrabold text-slate-900 tracking-tight mb-6">
              Turn your textbook into an <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">interactive exam</span>.
            </h1>
            <p className="text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
              Upload any PDF or text document. Customize the number of multiple choice and writing questions to help you master the material.
            </p>
          </div>

          <div className="w-full max-w-3xl relative z-10">
            {status === AppStatus.ERROR && (
               <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl shadow-sm flex items-center justify-between">
                 <span>{errorMsg}</span>
                 <button onClick={() => setStatus(AppStatus.IDLE)} className="text-sm font-bold underline">Try Again</button>
               </div>
            )}
            
            <FileUpload 
              onFileSelect={handleFileSelect} 
              isLoading={status === AppStatus.GENERATING} 
            />
            
            {status === AppStatus.GENERATING && (
              <p className="mt-4 text-center text-slate-500 text-sm animate-pulse">
                {loadingStatus}
              </p>
            )}
          </div>
        </main>
        
        <footer className="py-8 text-center text-slate-400 text-sm">
          &copy; {new Date().getFullYear()} ExamGenius AI. Built with React & Google Gemini.
        </footer>
      </div>
    </div>
  );
};

export default App;
