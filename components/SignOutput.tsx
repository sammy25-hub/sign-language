
import React from 'react';
import { ReplayIcon, SpeakerIcon } from './icons';

interface SignOutputProps {
  words: string[];
  isSpeaking: boolean;
  isDetecting: boolean;
  onReplay: () => void;
  selectedVoice: string;
  onVoiceChange: (voice: string) => void;
}

const voices = [
    { id: 'Kore', name: 'Kore (Standard Female)' },
    { id: 'Puck', name: 'Puck (Standard Male)' },
    { id: 'Charon', name: 'Charon (Deep Male)' },
    { id: 'Zephyr', name: 'Zephyr (Calm Female)' },
    { id: 'Fenrir', name: 'Fenrir (Strong Male)' },
];

const SignOutput: React.FC<SignOutputProps> = ({ words, isSpeaking, isDetecting, onReplay, selectedVoice, onVoiceChange }) => {
  const sentence = words.join(' ');
  const displaySentence = sentence || (isDetecting ? 'Listening...' : 'Awaiting detection...');

  return (
    <div className="bg-gray-800 rounded-lg p-6 shadow-lg h-full flex flex-col">
      <h2 className="text-2xl font-bold mb-4 text-purple-400">Recognized Text</h2>
      <div className="flex-grow bg-gray-900 rounded-md p-4 text-lg min-h-[150px] overflow-y-auto">
        <p className="whitespace-pre-wrap leading-relaxed">
            {displaySentence}
        </p>
      </div>
      <div className="mt-6 space-y-4">
        <div>
            <label htmlFor="voice-select" className="block text-sm font-medium text-gray-400 mb-2">
                Playback Voice
            </label>
            <select
                id="voice-select"
                value={selectedVoice}
                onChange={(e) => onVoiceChange(e.target.value)}
                disabled={isSpeaking}
                className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {voices.map(voice => (
                <option key={voice.id} value={voice.id}>
                    {voice.name}
                </option>
                ))}
            </select>
        </div>
        <div className="flex justify-center">
            <button
                onClick={onReplay}
                disabled={isSpeaking || !sentence}
                className={`px-6 py-3 font-semibold rounded-full transition-all duration-300 flex items-center gap-2 w-full justify-center ${
                isSpeaking
                    ? 'bg-gray-600 cursor-wait'
                    : !sentence
                    ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-700 transform hover:scale-105'
                }`}
            >
            {isSpeaking ? <SpeakerIcon animate={true} /> : <ReplayIcon />}
            {isSpeaking ? 'Speaking...' : 'Replay Audio'}
            </button>
        </div>
      </div>
    </div>
  );
};

export default SignOutput;
