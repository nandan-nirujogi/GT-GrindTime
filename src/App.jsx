import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, Play, Pause, RotateCcw, X } from 'lucide-react';

export default function App() {
  const [modes, setModes] = useState({
    short: { label: 'Short Session', duration: 25 * 60, break: 5 * 60 },
    long: { label: 'Long Session', duration: 90 * 60, break: 10 * 60 }
  });
  
  const [currentMode, setCurrentMode] = useState('short');
  const [timeLeft, setTimeLeft] = useState(modes.short.duration);
  const [isActive, setIsActive] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    let interval = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(time => time - 1);
      }, 1000);
    } else if (isActive && timeLeft === 0) {
      setIsActive(false);
      
      // Handle automatic break transition
      if (!isBreak && modes[currentMode].break > 0) {
        setIsBreak(true);
        setTimeLeft(modes[currentMode].break);
        setIsActive(true); // Automatically start the break
      } else {
        setIsBreak(false);
        setTimeLeft(modes[currentMode].duration);
      }
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, currentMode, isBreak, modes]);

  const handleModeChange = (mode) => {
    setCurrentMode(mode);
    setIsBreak(false);
    setTimeLeft(modes[mode].duration);
    setIsActive(false);
  };

  const toggleTimer = () => setIsActive(!isActive);

  const resetTimer = () => {
    setIsActive(false);
    setIsBreak(false);
    setTimeLeft(modes[currentMode].duration);
  };
  
  // Settings Change Handler
  const handleDurationChange = (mode, field, minutes) => {
    const value = parseInt(minutes) || 1;
    setModes(prev => ({
      ...prev,
      [mode]: {
        ...prev[mode],
        [field]: value * 60
      }
    }));
    // Live update timer if modifying current active state
    if (currentMode === mode && !isActive) {
      if ((field === 'duration' && !isBreak) || (field === 'break' && isBreak)) {
        setTimeLeft(value * 60);
      }
    }
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-black text-white font-sans selection:bg-white/20">
      {/* Black & White Minimal Background */}
      <div className="absolute inset-0 z-0">
        <motion.div 
          animate={{ scale: [1, 1.05, 1], rotate: [0, 2, 0] }}
          transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[-10%] left-[-10%] w-[60vw] h-[60vw] bg-white/[0.03] rounded-full filter blur-[100px]"
        />
        <motion.div 
          animate={{ scale: [1, 1.1, 1], rotate: [0, -2, 0] }}
          transition={{ duration: 30, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-[-10%] right-[-10%] w-[70vw] h-[70vw] bg-white/[0.02] rounded-full filter blur-[120px]"
        />
      </div>

      {/* Racing styled metallic GT logo in Top Left corner */}
      <div className="absolute top-6 left-6 sm:top-10 sm:left-10 z-50">
        <svg viewBox="0 0 180 140" xmlns="http://www.w3.org/2000/svg" className="w-[100px] h-[80px] sm:w-[150px] sm:h-[115px] select-none transition-transform hover:scale-105 duration-300 drop-shadow-[0_10px_20px_rgba(0,0,0,0.9)] cursor-pointer">
          <defs>
            <linearGradient id="chrome" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="40%" stopColor="#d1d5db" />
              <stop offset="50%" stopColor="#9ca3af" />
              <stop offset="60%" stopColor="#f3f4f6" />
              <stop offset="100%" stopColor="#ffffff" />
            </linearGradient>
          </defs>
          <g transform="skewX(-22) translate(40, 0)">
            {/* Chrome Background/Border - rendered first so it sits behind */}
            <g stroke="url(#chrome)" strokeWidth="12" strokeLinejoin="round" fill="none">
              <text x="0" y="75" fontSize="85" fontWeight="900" fontFamily="Impact, 'Arial Black', sans-serif">G</text>
              <text x="56" y="112" fontSize="85" fontWeight="900" fontFamily="Impact, 'Arial Black', sans-serif">T</text>
            </g>
            
            {/* Pure Black Fill - rendered on top, creating the seamless inner badge */}
            <g fill="#000000" stroke="none">
              <text x="0" y="75" fontSize="85" fontWeight="900" fontFamily="Impact, 'Arial Black', sans-serif">G</text>
              <text x="56" y="112" fontSize="85" fontWeight="900" fontFamily="Impact, 'Arial Black', sans-serif">T</text>
            </g>
          </g>
        </svg>
      </div>

      <main className="relative z-10 flex flex-col items-center w-full max-w-xl px-6">
        {/* Top Navbar */}
        <nav className="flex items-center justify-between w-full mb-12 p-2 bg-[#111] border border-[#333] rounded-full shadow-2xl relative">
          <div className="flex w-full relative h-full">
            {Object.keys(modes).map((mode) => (
              <button
                key={mode}
                onClick={() => handleModeChange(mode)}
                className={`relative flex-1 py-3 px-2 sm:px-4 text-xs sm:text-sm font-medium transition-colors z-10 rounded-full outline-none focus:outline-none ${
                  currentMode === mode ? 'text-black' : 'text-gray-400 hover:text-white'
                }`}
              >
                <span className="relative z-20">{modes[mode].label}</span>
                {currentMode === mode && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 bg-white rounded-full -z-10"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
              </button>
            ))}
          </div>
          <button 
            onClick={() => setShowSettings(true)}
            className="p-3 ml-2 text-gray-400 hover:text-white transition-colors bg-[#1a1a1a] rounded-full hover:bg-[#2a2a2a] outline-none"
          >
            <Settings size={20} />
          </button>
        </nav>

        {/* Timer Display */}
        <motion.div 
          layout
          className="flex flex-col items-center justify-center p-12 bg-black backdrop-blur-md border border-[#333] rounded-[3rem] shadow-[0_15px_50px_rgba(0,0,0,0.8)] w-full max-w-[440px] relative overflow-hidden"
        >
          <motion.h2 
            layout="position"
            className="text-xs sm:text-sm uppercase tracking-[0.3em] text-gray-400 font-bold mb-6"
          >
            {isBreak ? 'Break' : 'Focus'}
          </motion.h2>
          
          <div className="relative">
            <div className="text-[5.5rem] sm:text-[7rem] font-bold tracking-tighter leading-none tabular-nums text-white">
              {formatTime(timeLeft)}
            </div>
          </div>
        </motion.div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-8 mt-12 w-full">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={resetTimer}
            className="p-5 rounded-full bg-black border border-[#333] text-gray-400 hover:text-white hover:bg-[#111] transition-all outline-none"
          >
            <RotateCcw size={24} />
          </motion.button>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={toggleTimer}
            className="w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center rounded-[2rem] bg-white hover:bg-gray-200 border border-transparent text-black transition-colors shadow-lg outline-none"
          >
            {isActive ? <Pause size={40} className="fill-current" /> : <Play size={40} className="fill-current ml-2" />}
          </motion.button>
        </div>
      </main>

      {/* Settings Modal */}
      <AnimatePresence>
        {showSettings && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-sm bg-[#111] border border-[#333] rounded-3xl p-6 shadow-2xl"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold tracking-tight text-white">Timer Settings</h3>
                <button onClick={() => setShowSettings(false)} className="text-gray-400 hover:text-white transition pl-4">
                  <X size={24} />
                </button>
              </div>

              <div className="space-y-6">
                {Object.keys(modes).map(mode => (
                  <div key={mode} className="space-y-3">
                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-widest">{modes[mode].label}</h4>
                    <div className="flex gap-4">
                      <div className="flex-1">
                        <label className="block text-xs text-gray-400 mb-1">Focus (min)</label>
                        <input 
                          type="number" 
                          min="1"
                          value={Math.floor(modes[mode].duration / 60)}
                          onChange={(e) => handleDurationChange(mode, 'duration', e.target.value)}
                          className="w-full bg-black border border-[#333] rounded-lg px-3 py-2 text-white outline-none focus:border-white transition-colors"
                        />
                      </div>
                      <div className="flex-1">
                        <label className="block text-xs text-gray-400 mb-1">Break (min)</label>
                        <input 
                          type="number" 
                          min="1"
                          value={Math.floor(modes[mode].break / 60)}
                          onChange={(e) => handleDurationChange(mode, 'break', e.target.value)}
                          className="w-full bg-black border border-[#333] rounded-lg px-3 py-2 text-white outline-none focus:border-white transition-colors"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
