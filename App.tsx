
import React, { useState, useCallback, useEffect, useRef } from 'react';
import CameraController from './components/CameraController';
import Header from './components/Header';
import SignOutput from './components/SignOutput';
import { textToSpeech } from './services/geminiService';
import { playAudio } from './utils/audioUtils';
import { StartIcon, StopIcon } from './components/icons';

const App: React.FC = () => {
  const [isDetecting, setIsDetecting] = useState<boolean>(false);
  const [recognizedWords, setRecognizedWords] = useState<string[]>([]);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [lastSpokenText, setLastSpokenText] = useState<string>('');
  const [selectedVoice, setSelectedVoice] = useState<string>('Kore');
  const lastWordRef = useRef<string | null>(null);
  const wordTimeoutRef = useRef<number | null>(null);

  const handleGestureRecognized = useCallback((gesture: string) => {
    if (gesture !== lastWordRef.current) {
      if (wordTimeoutRef.current) {
        clearTimeout(wordTimeoutRef.current);
      }
      lastWordRef.current = gesture;
      
      wordTimeoutRef.current = window.setTimeout(() => {
        setRecognizedWords(prev => [...prev, gesture]);
        lastWordRef.current = null;
      }, 500); // Debounce to avoid rapid repetition
    }
  }, []);

  const speakText = useCallback(async (text: string) => {
    if (!text || isSpeaking || text === lastSpokenText) return;

    setIsSpeaking(true);
    setLastSpokenText(text);
    try {
      const audioData = await textToSpeech(text, selectedVoice);
      if (audioData) {
        await playAudio(audioData);
      }
    } catch (error) {
      console.error("Error in text-to-speech process:", error);
    } finally {
      setIsSpeaking(false);
    }
  }, [isSpeaking, lastSpokenText, selectedVoice]);

  const handleStartStop = () => {
    const newIsDetecting = !isDetecting;
    setIsDetecting(newIsDetecting);
    if (!newIsDetecting) {
      // When stopping, speak the final sentence
      const sentence = recognizedWords.join(' ');
      if (sentence) {
        speakText(sentence);
      }
    } else {
      // When starting, clear previous results
      setRecognizedWords([]);
      setLastSpokenText('');
    }
  };
  
  const handleReplay = () => {
    const sentence = recognizedWords.join(' ');
    if (sentence) {
        speakText(sentence);
    }
  };

  useEffect(() => {
    return () => {
      if (wordTimeoutRef.current) {
        clearTimeout(wordTimeoutRef.current);
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center p-4 font-sans">
      <Header />
      <div className="w-full max-w-5xl mx-auto flex flex-col lg:flex-row gap-8 mt-6">
        <div className="lg:w-2/3 w-full">
            <CameraController 
                isDetecting={isDetecting} 
                onGestureRecognized={handleGestureRecognized} 
            />
            <div className="mt-6 flex justify-center">
            <button
              onClick={handleStartStop}
              className={`px-8 py-4 text-lg font-bold rounded-full transition-all duration-300 flex items-center gap-3 transform hover:scale-105 ${
                isDetecting
                  ? 'bg-red-600 hover:bg-red-700'
                  : 'bg-green-600 hover:bg-green-700'
              }`}
            >
              {isDetecting ? <StopIcon /> : <StartIcon />}
              {isDetecting ? 'Stop Detection' : 'Start Detection'}
            </button>
          </div>
        </div>
        <div className="lg:w-1/3 w-full">
            <SignOutput 
                words={recognizedWords} 
                isSpeaking={isSpeaking}
                isDetecting={isDetecting}
                onReplay={handleReplay}
                selectedVoice={selectedVoice}
                onVoiceChange={setSelectedVoice}
            />
        </div>
      </div>
       <footer className="w-full max-w-5xl mx-auto text-center text-gray-500 mt-8 py-4">
        <p>Note: This app uses a simplified gesture recognizer for demonstration. Supported signs: Yes, No, One, Pointing, Stop, Wave, Victory, I Love You.</p>
      </footer>
    </div>
  );
};

export default App;
