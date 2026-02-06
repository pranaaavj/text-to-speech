import React, { useState, useEffect } from 'react';
import axios from 'axios';
import VoiceSelector from './components/VoiceSelector';
import TextInput from './components/TextInput';
import AudioPlayer from './components/AudioPlayer';
import { Mic } from 'lucide-react';

const API_BASE_URL = 'http://localhost:3001/api';

function App() {
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState(null);
  const [text, setText] = useState('');
  const [audioUrls, setAudioUrls] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [playRequestId, setPlayRequestId] = useState(0);

  // Fetch voices on mount
  useEffect(() => {
    const fetchVoices = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/voices`);
        if (response.data.success) {
          setVoices(response.data.data);
          // Default to first English voice
          const defaultVoice =
            response.data.data.find((v) => v.code === 'en') ||
            response.data.data[0];
          setSelectedVoice(defaultVoice);
        }
      } catch (err) {
        console.error('Error fetching voices:', err);
        setError('Failed to load voices. Is the backend running?');
      }
    };

    fetchVoices();
  }, []);

  const handleSpeak = async () => {
    if (!text.trim()) return;
    if (!selectedVoice) return;

    setIsLoading(true);
    setError('');
    setAudioUrls([]);
    setPlayRequestId((prev) => prev + 1);

    try {
      const response = await axios.post(`${API_BASE_URL}/speak`, {
        text,
        lang: selectedVoice.code,
      });

      if (response.data.success) {
        setAudioUrls(response.data.data);
      }
    } catch (err) {
      console.error('Error generating audio:', err);
      setError('Failed to generate speech. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className='min-h-screen bg-[#1a1a1a] text-white flex flex-col items-center py-12 px-4 font-sans'>
      <div className='w-full max-w-2xl bg-[#242424] p-8 rounded-2xl shadow-2xl border border-gray-800'>
        <header className='flex items-center justify-center mb-10 space-x-3'>
          <div className='p-3 bg-blue-500/10 rounded-full'>
            <Mic
              size={32}
              className='text-blue-500'
            />
          </div>
          <h1 className='text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent'>
            Text to Speech
          </h1>
        </header>

        {error && (
          <div className='mb-6 p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg text-sm'>
            {error}
          </div>
        )}

        <div className='flex flex-col items-center'>
          <VoiceSelector
            voices={voices}
            selectedVoice={selectedVoice}
            onChange={setSelectedVoice}
          />

          <TextInput
            text={text}
            onChange={setText}
          />

          <AudioPlayer
            key={playRequestId}
            audioUrls={audioUrls}
            isLoading={isLoading}
            onPlay={handleSpeak}
          />
        </div>
      </div>

      <footer className='mt-12 text-gray-500 text-sm'>
        Powered by Node.js, React & Google TTS
      </footer>
    </div>
  );
}

export default App;
