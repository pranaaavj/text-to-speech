import React from 'react';
import { ChevronDown } from 'lucide-react';

const VoiceSelector = ({ voices, selectedVoice, onChange }) => {
  return (
    <div className='w-full max-w-md mb-6'>
      <label className='block text-sm font-medium text-gray-300 mb-2'>
        Select Voice
      </label>
      <div className='relative'>
        <select
          className='block w-full bg-gray-800 border border-gray-700 text-white py-3 px-4 pr-10 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none transition-colors'
          value={selectedVoice?.code || ''}
          onChange={(e) => {
            const voice = voices.find((v) => v.code === e.target.value);
            onChange(voice);
          }}>
          {voices.map((voice) => (
            <option
              key={voice.code}
              value={voice.code}>
              {voice.name} ({voice.lang})
            </option>
          ))}
        </select>
        <div className='pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400'>
          <ChevronDown size={20} />
        </div>
      </div>
    </div>
  );
};

export default VoiceSelector;
