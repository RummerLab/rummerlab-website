'use client';

import { useState } from 'react';

interface ExpandableTextProps {
  text: string;
  maxLength?: number;
  className?: string;
}

const ExpandableText = ({ text, maxLength = 200, className = '' }: ExpandableTextProps) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const shouldTruncate = text.length > maxLength;
  const displayText = isExpanded ? text : `${text.slice(0, maxLength)}...`;

  const handleToggle = () => {
    setIsExpanded((prev) => !prev);
  };

  if (!shouldTruncate) {
    return (
      <p className={`text-gray-700 dark:text-gray-300 ${className}`}>
        {text}
      </p>
    );
  }

  return (
    <div className={className}>
      <p className="text-gray-700 dark:text-gray-300">{displayText}</p>
      <button
        type="button"
        onClick={handleToggle}
        aria-expanded={isExpanded}
        className="mt-2 rounded-sm text-sm font-medium text-blue-600 hover:text-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
      >
        {isExpanded ? 'Show Less' : 'Read More'}
      </button>
    </div>
  );
};

export default ExpandableText;
