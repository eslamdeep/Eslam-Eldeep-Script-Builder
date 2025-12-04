import React, { useState } from 'react';
import Header from './components/Header';
import InputPanel from './components/InputPanel';
import OutputPanel from './components/OutputPanel';
import { generateScript } from './services/geminiService';
import { ScriptInputData, ScriptResponse } from './types';

function App() {
  const [scriptData, setScriptData] = useState<ScriptResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async (formData: ScriptInputData) => {
    setIsLoading(true);
    setError(null);
    setScriptData(null); // Clear previous result
    try {
      const result = await generateScript(formData);
      setScriptData(result);
    } catch (err: any) {
      setError(err.message || 'حدث خطأ غير متوقع');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 font-sans selection:bg-brand-500 selection:text-white pb-12">
      <Header />
      
      <main className="container mx-auto px-4 pt-8">
        
        {/* Error Alert */}
        {error && (
            <div className="max-w-6xl mx-auto mb-6 bg-red-900/50 border border-red-500/50 text-red-200 px-6 py-4 rounded-xl flex items-center gap-3">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {error}
            </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 max-w-7xl mx-auto">
          {/* Input Section - Takes 4 columns on large screens */}
          <div className="lg:col-span-4">
            <InputPanel onSubmit={handleGenerate} isLoading={isLoading} />
          </div>

          {/* Output Section - Takes 8 columns on large screens */}
          <div className="lg:col-span-8">
            <OutputPanel data={scriptData} />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;