import React, { useState } from 'react';

const CodeInput = ({ onExplain, isLoading }) => {
  const [code, setCode] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (code.trim() && onExplain) {
      onExplain(code);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-xl font-semibold text-gray-800 mb-4">
        Enter Your Code
      </h2>
      
      <form onSubmit={handleSubmit}>
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Paste your JavaScript or React code here..."
          className="w-full h-64 p-4 border border-gray-300 rounded-md font-mono text-sm resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          disabled={isLoading}
        />
        
        <div className="mt-4 flex justify-between items-center">
          <p className="text-sm text-gray-600">
            {code.length > 0 ? `${code.length} characters` : 'Start typing...'}
          </p>
          
          <button
            type="submit"
            disabled={!code.trim() || isLoading}
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? 'Explaining...' : 'Explain Code'}
          </button>
        </div>
      </form>
      
      <div className="mt-4 text-sm text-gray-500">
        <p>💡 Tip: Works best with JavaScript functions, React components, and hooks</p>
      </div>
    </div>
  );
};

export default CodeInput;