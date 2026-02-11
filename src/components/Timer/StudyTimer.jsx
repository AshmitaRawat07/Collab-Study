import React, { useState, useEffect, useCallback } from 'react';
import { 
  Play, Pause, RotateCcw, Bell, 
  Timer, Coffee, CheckCircle, Target 
} from 'lucide-react';

const StudyTimer = () => {
  const [timeLeft, setTimeLeft] = useState(25 * 60); // 25 minutes
  const [isActive, setIsActive] = useState(false);
  const [sessionType, setSessionType] = useState('work');
  const [workDuration, setWorkDuration] = useState(25);
  const [breakDuration, setBreakDuration] = useState(5);
  const [sessionsCompleted, setSessionsCompleted] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  const totalWorkTime = workDuration * 60;
  const totalBreakTime = breakDuration * 60;

  const playNotification = useCallback(() => {
    if (notificationsEnabled && 'Notification' in window && Notification.permission === 'granted') {
      new Notification(`Time's up!`, {
        body: sessionType === 'work' ? 'Time for a break! ☕' : 'Back to work! 📚',
        icon: '/favicon.ico'
      });
    }
    
    // Play sound
    const audio = new Audio('https://assets.mixkit.co/sfx/preview/mixkit-alarm-digital-clock-beep-989.mp3');
    audio.play().catch(console.error);
  }, [notificationsEnabled, sessionType]);

  const handleSessionEnd = useCallback(() => {
    playNotification();
    
    if (sessionType === 'work') {
      setSessionsCompleted(prev => prev + 1);
      setSessionType('break');
      setTimeLeft(breakDuration * 60);
    } else {
      setSessionType('work');
      setTimeLeft(workDuration * 60);
    }
    
    setIsActive(false);
  }, [sessionType, breakDuration, workDuration, setSessionsCompleted, setSessionType, setTimeLeft, setIsActive, playNotification]);

  useEffect(() => {
    let interval = null;

    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(time => time - 1);
      }, 1000);
    } else if (isActive && timeLeft === 0) {
      handleSessionEnd();
    }

    return () => clearInterval(interval);
  }, [isActive, timeLeft, handleSessionEnd]);

  useEffect(() => {
    if (sessionType === 'work') {
      setTimeLeft(workDuration * 60);
    } else {
      setTimeLeft(breakDuration * 60);
    }
  }, [workDuration, breakDuration, sessionType]);

  const requestNotificationPermission = () => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().then(permission => {
        setNotificationsEnabled(permission === 'granted');
      });
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progressPercentage = (timeLeft / (sessionType === 'work' ? totalWorkTime : totalBreakTime)) * 100;

  const startTimer = () => {
    setIsActive(true);
    requestNotificationPermission();
  };

  const pauseTimer = () => setIsActive(false);
  
  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(sessionType === 'work' ? totalWorkTime : totalBreakTime);
  };

  const quickStart = (minutes) => {
    if (sessionType === 'work') {
      setWorkDuration(minutes);
    } else {
      setBreakDuration(minutes);
    }
    setTimeLeft(minutes * 60);
    if (!isActive) {
      startTimer();
    }
  };

  const sessionTypes = [
    { id: 'work', label: 'Work', icon: <Timer size={18} />, color: 'bg-blue-500', duration: workDuration },
    { id: 'break', label: 'Break', icon: <Coffee size={18} />, color: 'bg-green-500', duration: breakDuration }
  ];

  const quickDurations = [5, 10, 15, 25, 30, 45];

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-800">Study Timer</h2>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <Bell size={18} className={`${notificationsEnabled ? 'text-green-500' : 'text-gray-400'}`} />
          </button>
          <div className="flex items-center text-sm bg-gray-100 px-3 py-1 rounded-full">
            <CheckCircle size={14} className="text-green-500 mr-1" />
            <span className="font-medium">{sessionsCompleted}</span>
            <span className="text-gray-500 ml-1">sessions</span>
          </div>
        </div>
      </div>

      {/* Session Type Selector */}
      <div className="flex space-x-2 mb-6">
        {sessionTypes.map((type) => (
          <button
            key={type.id}
            onClick={() => {
              setSessionType(type.id);
              setIsActive(false);
            }}
            className={`flex-1 flex items-center justify-center space-x-2 py-3 rounded-lg transition-all ${
              sessionType === type.id
                ? `${type.color.replace('bg-', 'bg-')} text-white`
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {type.icon}
            <span className="font-medium">{type.label}</span>
            <span className="text-sm opacity-90">{type.duration}m</span>
          </button>
        ))}
      </div>

      {/* Timer Display */}
      <div className="text-center mb-8">
        <div className="relative w-48 h-48 mx-auto mb-6">
          {/* Circular Progress */}
          <svg className="w-full h-full transform -rotate-90">
            <circle
              cx="96"
              cy="96"
              r="84"
              fill="none"
              stroke="#e5e7eb"
              strokeWidth="8"
            />
            <circle
              cx="96"
              cy="96"
              r="84"
              fill="none"
              stroke={sessionType === 'work' ? '#3b82f6' : '#10b981'}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray="528"
              strokeDashoffset={528 - (528 * progressPercentage) / 100}
            />
          </svg>
          
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="text-5xl font-bold tracking-tight">
              {formatTime(timeLeft)}
            </div>
            <div className="text-sm text-gray-500 mt-2 capitalize">
              {sessionType} Session
            </div>
            {isActive && (
              <div className="text-xs text-gray-400 mt-1">
                {sessionType === 'work' ? 'Focus Time' : 'Relax Time'}
              </div>
            )}
          </div>
        </div>

        {/* Control Buttons */}
        <div className="flex justify-center space-x-4">
          {!isActive ? (
            <button
              onClick={startTimer}
              className="btn-primary flex items-center space-x-2"
            >
              <Play size={18} />
              <span>Start</span>
            </button>
          ) : (
            <button
              onClick={pauseTimer}
              className="px-6 py-3 bg-yellow-500 text-white font-medium rounded-lg hover:bg-yellow-600 flex items-center space-x-2"
            >
              <Pause size={18} />
              <span>Pause</span>
            </button>
          )}
          <button
            onClick={resetTimer}
            className="px-6 py-3 bg-gray-200 text-gray-700 font-medium rounded-lg hover:bg-gray-300 flex items-center space-x-2"
          >
            <RotateCcw size={18} />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Quick Start */}
      <div className="mb-6">
        <div className="flex items-center mb-3">
          <Target size={16} className="text-gray-400 mr-2" />
          <h3 className="text-sm font-medium text-gray-700">Quick Start</h3>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {quickDurations.map((minutes) => (
            <button
              key={minutes}
              onClick={() => quickStart(minutes)}
              className="py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium transition-colors"
            >
              {minutes}m
            </button>
          ))}
        </div>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="p-4 bg-gray-50 rounded-lg mb-4 animate-slideDown">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-medium text-gray-700">Timer Settings</h3>
            <label className="flex items-center space-x-2">
              <span className="text-sm text-gray-600">Notifications</span>
              <input
                type="checkbox"
                checked={notificationsEnabled}
                onChange={(e) => setNotificationsEnabled(e.target.checked)}
                className="toggle"
              />
            </label>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Work Duration: {workDuration} minutes
              </label>
              <input
                type="range"
                min="5"
                max="60"
                step="5"
                value={workDuration}
                onChange={(e) => setWorkDuration(parseInt(e.target.value))}
                className="w-full"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Break Duration: {breakDuration} minutes
              </label>
              <input
                type="range"
                min="1"
                max="30"
                step="1"
                value={breakDuration}
                onChange={(e) => setBreakDuration(parseInt(e.target.value))}
                className="w-full"
              />
            </div>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 text-center">
        <div className="bg-blue-50 p-3 rounded-lg">
          <div className="text-2xl font-bold text-blue-600">{workDuration}</div>
          <div className="text-sm text-blue-500">Work (min)</div>
        </div>
        <div className="bg-green-50 p-3 rounded-lg">
          <div className="text-2xl font-bold text-green-600">{breakDuration}</div>
          <div className="text-sm text-green-500">Break (min)</div>
        </div>
      </div>

      <style jsx>{`
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-slideDown {
          animation: slideDown 0.3s ease-out;
        }
        .toggle {
          appearance: none;
          width: 44px;
          height: 24px;
          background: #d1d5db;
          border-radius: 12px;
          position: relative;
          cursor: pointer;
          transition: background 0.2s;
        }
        .toggle:checked {
          background: #3b82f6;
        }
        .toggle::before {
          content: '';
          position: absolute;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: white;
          top: 2px;
          left: 2px;
          transition: transform 0.2s;
        }
        .toggle:checked::before {
          transform: translateX(20px);
        }
      `}</style>
    </div>
  );
};

export default StudyTimer;