import React, { useState } from 'react';
import CodeInput from './components/CodeInput';
import ExplanationOutput from './components/ExplanationOutput';
import LoadingSpinner from './components/LoadingSpinner';
import { geminiAPI } from './services/geminiAPI';
import { codeParser } from './utils/codeParser';

function App() {
  const [explanations, setExplanations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleExplainCode = async (code) => {
    // Validate code first
    const validation = codeParser.validateCode(code);
    if (!validation.isValid) {
      setError(validation.error);
      return;
    }

    setIsLoading(true);
    setError(null);
    setExplanations([]);

    try {
      const result = await geminiAPI.explainCode(code);
      setExplanations(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            AI Code Explainer
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Get clear, line-by-line explanations of your JavaScript and React code using AI
          </p>
        </header>
        
        {/* Main Content */}
        <main className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Code Input Section */}
            <div>
              <CodeInput 
                onExplain={handleExplainCode}
                isLoading={isLoading}
              />
            </div>
            
            {/* Explanation Output Section */}
            <div>
              <ExplanationOutput 
                explanations={explanations}
                isLoading={isLoading}
                error={error}
              />
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="mt-16 text-center text-gray-500 text-sm">
          <p>Powered by Gemini 2.5 Flash API • Built with React & Tailwind CSS</p>
        </footer>
      </div>
    </div>
  )
}

export default App
