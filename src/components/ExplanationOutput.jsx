import React from 'react';

const ExplanationOutput = ({ explanations, isLoading, error }) => {
  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-red-600 mb-4">
          Error
        </h2>
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <p className="text-red-700">{error}</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">
          Explanation
        </h2>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Analyzing your code...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!explanations || explanations.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">
          Explanation
        </h2>
        <div className="flex items-center justify-center h-64">
          <div className="text-center text-gray-500">
            <div className="text-4xl mb-4">📝</div>
            <p>Enter some code to see the line-by-line explanation</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-xl font-semibold text-gray-800 mb-4">
        Line-by-Line Explanation
      </h2>
      
      <div className="space-y-4">
        {explanations.map((item, index) => (
          <div key={index} className="border-l-4 border-blue-500 pl-4 py-2">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0">
                <span className="inline-flex items-center justify-center w-8 h-8 bg-blue-100 text-blue-800 text-sm font-medium rounded-full">
                  {item.lineNumber}
                </span>
              </div>
              
              <div className="flex-1 min-w-0">
                {item.codeLine && (
                  <div className="bg-gray-50 rounded-md p-3 mb-2">
                    <code className="text-sm font-mono text-gray-800">
                      {item.codeLine}
                    </code>
                  </div>
                )}
                
                <p className="text-gray-700 text-sm leading-relaxed">
                  {item.explanation}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ExplanationOutput;