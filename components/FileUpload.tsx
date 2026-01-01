import React, { useRef, useState } from 'react';
import { Upload, FileText, AlertCircle, Settings, Sliders } from 'lucide-react';

interface FileUploadProps {
  onFileSelect: (file: File, mcqCount: number, writingCount: number) => void;
  isLoading: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, isLoading }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  
  // Configuration State
  const [mcqCount, setMcqCount] = useState<number>(20);
  const [writingCount, setWritingCount] = useState<number>(2);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      validateAndProcess(file);
    }
  };

  const validateAndProcess = (file: File) => {
    setError(null);
    if (file.size > 20 * 1024 * 1024) {
      setError("File is too large. Please upload a document smaller than 20MB.");
      return;
    }
    
    const validTypes = ['application/pdf', 'text/plain', 'text/csv', 'application/rtf'];
    if (!validTypes.includes(file.type) && !file.name.endsWith('.md')) {
       console.warn("Uncommon file type, attempting to process anyway.");
    }

    onFileSelect(file, mcqCount, writingCount);
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      
      {/* Configuration Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <div className="flex items-center gap-2 mb-4 text-slate-800">
          <Settings className="w-5 h-5 text-indigo-600" />
          <h3 className="font-semibold">Exam Configuration</h3>
        </div>
        
        <div className="grid md:grid-cols-2 gap-8">
          <div className="space-y-3">
             <div className="flex justify-between items-center">
               <label className="text-sm font-medium text-slate-700">Multiple Choice Questions</label>
               <span className="bg-indigo-100 text-indigo-700 text-xs font-bold px-2 py-1 rounded-md">{mcqCount}</span>
             </div>
             <input 
               type="range" 
               min="1" 
               max="60" 
               value={mcqCount}
               onChange={(e) => setMcqCount(parseInt(e.target.value))}
               className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
               disabled={isLoading}
             />
             <div className="flex justify-between text-xs text-slate-400">
               <span>1</span>
               <span>60</span>
             </div>
          </div>

          <div className="space-y-3">
             <div className="flex justify-between items-center">
               <label className="text-sm font-medium text-slate-700">Writing / Short Answer</label>
               <span className="bg-purple-100 text-purple-700 text-xs font-bold px-2 py-1 rounded-md">{writingCount}</span>
             </div>
             <input 
               type="range" 
               min="0" 
               max="15" 
               value={writingCount}
               onChange={(e) => setWritingCount(parseInt(e.target.value))}
               className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
               disabled={isLoading}
             />
             <div className="flex justify-between text-xs text-slate-400">
               <span>0</span>
               <span>15</span>
             </div>
          </div>
        </div>
      </div>

      {/* Upload Area */}
      <div className="bg-white rounded-2xl shadow-xl border border-slate-100 p-6">
        <div className="text-center mb-6">
          <div className="mx-auto h-16 w-16 bg-indigo-50 rounded-full flex items-center justify-center mb-4">
            <Upload className="h-8 w-8 text-indigo-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Upload Your Book</h2>
          <p className="text-slate-600">
            Upload a PDF or text file to generate your custom exam.
          </p>
        </div>

        <div 
          className={`
            relative border-2 border-dashed rounded-xl p-10 text-center transition-all
            ${isLoading ? 'border-slate-200 bg-slate-50 opacity-70' : 'border-indigo-200 hover:border-indigo-400 hover:bg-indigo-50/50 cursor-pointer'}
          `}
          onClick={() => !isLoading && fileInputRef.current?.click()}
        >
          <input 
            type="file" 
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            accept=".pdf,.txt,.md,.csv"
            disabled={isLoading}
          />
          
          <div className="space-y-4">
            <div className="flex justify-center">
              <FileText className="h-10 w-10 text-slate-400" />
            </div>
            <div>
              <span className="font-semibold text-indigo-600">Click to upload</span>
              <span className="text-slate-500"> or drag and drop</span>
            </div>
            <p className="text-xs text-slate-400">PDF, TXT, MD up to 20MB</p>
          </div>
        </div>

        {error && (
          <div className="mt-4 p-4 bg-red-50 text-red-700 rounded-lg flex items-center gap-2">
            <AlertCircle className="h-5 w-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {isLoading && (
          <div className="mt-8 space-y-3">
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-indigo-600 animate-[loading_2s_ease-in-out_infinite] w-2/3"></div>
            </div>
            <p className="text-center text-sm text-indigo-600 font-medium animate-pulse">
              Reading document & generating {mcqCount + writingCount} questions...
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
