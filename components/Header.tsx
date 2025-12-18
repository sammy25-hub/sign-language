
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="w-full max-w-5xl mx-auto text-center">
      <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
        Sign Language to Speech AI
      </h1>
      <p className="mt-2 text-lg text-gray-300">
        Translate sign language into spoken words in real-time.
      </p>
    </header>
  );
};

export default Header;
