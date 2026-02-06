import React from 'react';

const TextInput = ({
  text,
  onChange,
  placeholder = 'Enter text to speak...',
}) => {
  return (
    <div className='w-full max-w-md mb-6'>
      <label className='block text-sm font-medium text-gray-300 mb-2'>
        Text to Speech
      </label>
      <textarea
        className='w-full h-40 bg-gray-800 border border-gray-700 text-white p-4 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none transition-colors'
        placeholder={placeholder}
        value={text}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
};

export default TextInput;
