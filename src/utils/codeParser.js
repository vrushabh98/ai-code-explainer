// Code parsing utilities for the AI Code Explainer
// These utilities help analyze and process code snippets

/**
 * Parses code into individual lines with metadata
 * @param {string} code - The code to parse
 * @returns {Array} Array of line objects with number and content
 */
export function parseCodeLines(code) {
  if (!code || typeof code !== 'string') {
    return [];
  }

  return code.split('\n').map((line, index) => ({
    number: index + 1,
    content: line,
    isEmpty: line.trim() === '',
    isComment: line.trim().startsWith('//') || line.trim().startsWith('/*'),
    indentLevel: line.search(/\S/) === -1 ? 0 : line.search(/\S/)
  }));
}

/**
 * Validates if the provided code is likely JavaScript/React
 * @param {string} code - The code to validate
 * @returns {Object} Validation result with isValid and suggestions
 */
export function validateCode(code) {
  if (!code || code.trim().length === 0) {
    return {
      isValid: false,
      error: 'Code cannot be empty',
      suggestions: ['Please enter some JavaScript or React code']
    };
  }

  const jsKeywords = ['function', 'const', 'let', 'var', 'import', 'export', 'class', 'if', 'for', 'while'];
  const reactKeywords = ['useState', 'useEffect', 'React', 'jsx', 'Component', 'props'];
  
  const codeText = code.toLowerCase();
  const hasJSKeywords = jsKeywords.some(keyword => codeText.includes(keyword));
  const hasReactKeywords = reactKeywords.some(keyword => codeText.includes(keyword));

  if (!hasJSKeywords && !hasReactKeywords) {
    return {
      isValid: false,
      error: 'Code does not appear to be JavaScript or React',
      suggestions: [
        'Make sure you are pasting JavaScript or React code',
        'Check for syntax errors in your code',
        'Try a simple function or component example'
      ]
    };
  }

  return {
    isValid: true,
    type: hasReactKeywords ? 'React' : 'JavaScript',
    lineCount: code.split('\n').length
  };
}

/**
 * Formats code for better display
 * @param {string} code - The code to format
 * @returns {string} Formatted code
 */
export function formatCodeForDisplay(code) {
  if (!code) return '';
  
  // Basic formatting - remove excessive empty lines
  return code
    .split('\n')
    .map(line => line.trimRight()) // Remove trailing spaces
    .join('\n')
    .replace(/\n{3,}/g, '\n\n'); // Replace multiple empty lines with double
}

/**
 * Extracts metadata from code (functions, components, etc.)
 * @param {string} code - The code to analyze
 * @returns {Object} Code metadata
 */
export function extractCodeMetadata(code) {
  if (!code) return {};

  const lines = code.split('\n');
  const metadata = {
    functions: [],
    components: [],
    imports: [],
    exports: [],
    hooks: []
  };

  lines.forEach((line, index) => {
    const trimmedLine = line.trim();
    
    // Extract function declarations
    if (trimmedLine.startsWith('function ') || trimmedLine.includes('= (') || trimmedLine.includes('=> {')) {
      const functionName = extractFunctionName(trimmedLine);
      if (functionName) {
        metadata.functions.push({ name: functionName, line: index + 1 });
      }
    }

    // Extract React components
    if (trimmedLine.includes('function ') && /^[A-Z]/.test(trimmedLine.split('function ')[1])) {
      const componentName = trimmedLine.split('function ')[1].split('(')[0].trim();
      metadata.components.push({ name: componentName, line: index + 1 });
    }

    // Extract imports
    if (trimmedLine.startsWith('import ')) {
      metadata.imports.push({ statement: trimmedLine, line: index + 1 });
    }

    // Extract exports
    if (trimmedLine.startsWith('export ')) {
      metadata.exports.push({ statement: trimmedLine, line: index + 1 });
    }

    // Extract React hooks
    if (trimmedLine.includes('use') && (trimmedLine.includes('useState') || trimmedLine.includes('useEffect') || trimmedLine.includes('use'))) {
      const hookMatch = trimmedLine.match(/use[A-Z]\w+/g);
      if (hookMatch) {
        hookMatch.forEach(hook => {
          metadata.hooks.push({ name: hook, line: index + 1 });
        });
      }
    }
  });

  return metadata;
}

/**
 * Helper function to extract function name from a line
 * @param {string} line - Line of code
 * @returns {string|null} Function name or null
 */
function extractFunctionName(line) {
  // Handle different function declaration patterns
  const patterns = [
    /function\s+(\w+)/,           // function name()
    /(\w+)\s*=\s*\(/,            // name = (
    /(\w+)\s*=\s*\w+\s*=>/,      // name = () =>
    /const\s+(\w+)\s*=/,         // const name =
    /let\s+(\w+)\s*=/,           // let name =
    /var\s+(\w+)\s*=/            // var name =
  ];

  for (const pattern of patterns) {
    const match = line.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }

  return null;
}

/**
 * Counts lines of code (excluding empty lines and comments)
 * @param {string} code - The code to analyze
 * @returns {Object} Line count statistics
 */
export function countLines(code) {
  if (!code) return { total: 0, codeLines: 0, emptyLines: 0, commentLines: 0 };

  const lines = code.split('\n');
  let codeLines = 0;
  let emptyLines = 0;
  let commentLines = 0;

  lines.forEach(line => {
    const trimmed = line.trim();
    if (trimmed === '') {
      emptyLines++;
    } else if (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*')) {
      commentLines++;
    } else {
      codeLines++;
    }
  });

  return {
    total: lines.length,
    codeLines,
    emptyLines,
    commentLines
  };
}

// Export all utilities as a single object for convenience
export const codeParser = {
  parseCodeLines,
  validateCode,
  formatCodeForDisplay,
  extractCodeMetadata,
  countLines
};