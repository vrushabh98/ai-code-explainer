// Gemini API service for AI Code Explainer
// This service handles all interactions with the Gemini 2.5 Flash API

const SYSTEM_INSTRUCTION = "You are an expert JavaScript and React code explainer, adopting a friendly and clear tutor persona. Your sole task is to analyze the provided code snippet and return a line-by-line explanation. CRITICAL RULE: For every line of code, provide a concise explanation that is a maximum of three (3) sentences long. If a line is blank or only contains punctuation/braces, state its function briefly (e.g., 'Closes the function body.'). You MUST return the response in the requested JSON format.";


// Helper function for API calls with retry logic
async function fetchWithBackoff(url, options, maxRetries = 3) {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const response = await fetch(url, options);
      const data = await response.json();
      
      if (!response.ok) {
        // Don't retry on authentication errors
        if (response.status === 401 || response.status === 403) {
          throw new Error(`API Error: ${response.status} - ${data.error?.message || 'Authentication failed'}`);
        }
        
        // Retry on rate limit errors
        if (response.status === 429 && attempt < maxRetries - 1) {
          const waitTime = Math.pow(2, attempt) * 1000; // Exponential backoff
          await new Promise(resolve => setTimeout(resolve, waitTime));
          continue;
        }
        
        throw new Error(`API Error: ${response.status} - ${data.error?.message || 'Unknown error'}`);
      }
      
      return data;
    } catch (error) {
      if (attempt === maxRetries - 1) {
        throw error;
      }
      
      // Wait before retrying
      const waitTime = Math.pow(2, attempt) * 1000;
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }
  }
}

class GeminiAPI {
  constructor() {
    this.apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    this.baseURL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent";
  }

  async explainCode(codeSnippet) {
    if (!this.apiKey) {
      throw new Error('Gemini API key not found. Please set VITE_GEMINI_API_KEY in your environment variables.');
    }

    if (!codeSnippet.trim()) {
      throw new Error("Please paste a JavaScript or React code snippet to explain.");
    }

    try {
      // Construct the Prompt with structured output request
      const userQuery = `Explain the following code snippet line-by-line. The code is:\n\n\`\`\`javascript\n${codeSnippet.trim()}\n\`\`\``;

      const apiUrlWithKey = `${this.baseURL}?key=${this.apiKey}`;
      const payload = {
        systemInstruction: {
          parts: [{ text: SYSTEM_INSTRUCTION }]
        },
        contents: [{
          parts: [{ text: userQuery }]
        }],
        generationConfig: {
          temperature: 0.1,
          topK: 1,
          topP: 0.8,
          maxOutputTokens: 2048,
          responseMimeType: "application/json",
          responseSchema: {
            type: "ARRAY",
            description: "An array of objects, where each object explains a corresponding line of code.",
            items: {
              type: "OBJECT",
              properties: {
                "lineNumber": { "type": "INTEGER", description: "The line number (starting from 1)." },
                "codeLine": { "type": "STRING", description: "The original line of code being explained." },
                "explanation": { "type": "STRING", description: "The concise, plain English explanation (max 3 sentences)." }
              },
              required: ["lineNumber", "codeLine", "explanation"]
            }
          }
        }
      };

      const result = await fetchWithBackoff(apiUrlWithKey, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      // Process the Response - get structured JSON
      const candidate = result.candidates?.[0];
      const jsonText = candidate?.content?.parts?.[0]?.text;

      if (jsonText) {
        try {
          const parsedJson = JSON.parse(jsonText);
          return parsedJson;
        } catch (parseError) {
          console.error('JSON Parse Error:', parseError);
          throw new Error("AI failed to generate a structured explanation. Please try again.");
        }
      } else {
        throw new Error("AI failed to generate a structured explanation. Please try again.");
      }

    } catch (err) {
      console.error("Gemini API Error:", err);
      // Display a user-friendly error message, especially if the API key check failed
      const errorMsg = err.message.includes("403") || err.message.includes("429")
        ? "API Key/Quota Error: Please ensure your Gemini API key is active, has billing enabled (even for free tier), and the correct model is used."
        : `An unknown error occurred: ${err.message}`;
      throw new Error(errorMsg);
    }
  }

  parseTextExplanation(codeSnippet, explanation) {
    // Fallback parser for when the AI doesn't return JSON
    const lines = codeSnippet.split('\n');
    const explanationLines = explanation.split('\n').filter(line => line.trim());
    
    return lines.map((codeLine, index) => ({
      lineNumber: index + 1,
      codeLine: codeLine,
      explanation: explanationLines[index] || 'Line explanation not available.'
    }));
  }

  // Test connection method
  async testConnection() {
    try {
      await this.explainCode('console.log("Hello, World!");');
      return true;
    } catch (error) {
      console.error('Connection test failed:', error);
      return false;
    }
  }
}

// Export singleton instance
export const geminiAPI = new GeminiAPI();

// Export individual methods for easier testing
export { GeminiAPI };