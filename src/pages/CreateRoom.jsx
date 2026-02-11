import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Hash, Users, Lock, Globe, 
  Clock, BookOpen, ArrowRight 
} from 'lucide-react';

const CreateRoom = () => {
  const navigate = useNavigate();
  const [roomName, setRoomName] = useState('');
  const [roomType, setRoomType] = useState('public');
  const [subject, setSubject] = useState('');
  const [duration, setDuration] = useState(60);
  const [maxParticipants, setMaxParticipants] = useState(10);

  const subjects = [
    'Mathematics', 'Physics', 'Chemistry', 'Biology',
    'Computer Science', 'Engineering', 'Business', 'Medicine',
    'Law', 'Arts', 'Languages', 'Other'
  ];

  const generateRoomId = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const roomId = generateRoomId();
    
    // Save room details to localStorage (or send to backend in real app)
    const roomData = {
      roomId,
      roomName: roomName || `${subject} Study Group`,
      roomType,
      subject,
      duration,
      maxParticipants,
      createdAt: new Date().toISOString(),
      createdBy: localStorage.getItem('username') || 'Anonymous'
    };
    
    localStorage.setItem(`room_${roomId}`, JSON.stringify(roomData));
    
    // Redirect to the new room
    navigate(`/room/${roomId}`);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Create Study Room</h1>
        <p className="text-gray-600 text-lg">
          Set up your perfect study environment and invite your classmates
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Room Details Card */}
        <div className="card">
          <div className="flex items-center mb-6">
            <BookOpen className="text-primary-600 mr-3" size={24} />
            <h2 className="text-2xl font-bold text-gray-800">Room Details</h2>
          </div>
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Room Name
              </label>
              <input
                type="text"
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                placeholder="e.g., CS101 Algorithms Study Group"
                className="input-field"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Subject
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                {subjects.map((sub) => (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => setSubject(sub)}
                    className={`py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                      subject === sub
                        ? 'bg-primary-500 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {sub}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Settings Cards */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Room Type */}
          <div className="card">
            <div className="flex items-center mb-4">
              <Globe className="text-primary-600 mr-2" size={20} />
              <h3 className="text-lg font-bold text-gray-800">Room Type</h3>
            </div>
            <div className="space-y-3">
              {[
                { id: 'public', icon: <Globe size={16} />, label: 'Public', desc: 'Anyone can join' },
                { id: 'private', icon: <Lock size={16} />, label: 'Private', desc: 'Invite only' },
                { id: 'link', icon: <Hash size={16} />, label: 'Link Only', desc: 'Anyone with link' }
              ].map((type) => (
                <label
                  key={type.id}
                  className={`flex items-center p-3 border rounded-lg cursor-pointer transition-all ${
                    roomType === type.id
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="roomType"
                    value={type.id}
                    checked={roomType === type.id}
                    onChange={(e) => setRoomType(e.target.value)}
                    className="mr-3"
                  />
                  <div className="flex-1">
                    <div className="flex items-center">
                      {type.icon}
                      <span className="font-medium ml-2">{type.label}</span>
                    </div>
                    <p className="text-sm text-gray-500 mt-1">{type.desc}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Session Settings */}
          <div className="card">
            <div className="flex items-center mb-4">
              <Clock className="text-primary-600 mr-2" size={20} />
              <h3 className="text-lg font-bold text-gray-800">Session Settings</h3>
            </div>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Duration: {duration} minutes
                </label>
                <input
                  type="range"
                  min="15"
                  max="240"
                  step="15"
                  value={duration}
                  onChange={(e) => setDuration(parseInt(e.target.value))}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>15 min</span>
                  <span>4 hours</span>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Max Participants: {maxParticipants}
                </label>
                <input
                  type="range"
                  min="2"
                  max="50"
                  value={maxParticipants}
                  onChange={(e) => setMaxParticipants(parseInt(e.target.value))}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>2 people</span>
                  <span>50 people</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Preview */}
        <div className="card bg-gradient-to-br from-primary-50 to-blue-50">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Room Preview</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center text-sm">
                <Hash size={14} className="text-gray-400 mr-2" />
                <span className="text-gray-600">Room ID:</span>
                <code className="ml-2 font-mono bg-white px-2 py-1 rounded">
                  {generateRoomId()}
                </code>
              </div>
              <div className="flex items-center text-sm">
                <Users size={14} className="text-gray-400 mr-2" />
                <span className="text-gray-600">Type:</span>
                <span className="ml-2 font-medium capitalize">{roomType}</span>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center text-sm">
                <Clock size={14} className="text-gray-400 mr-2" />
                <span className="text-gray-600">Duration:</span>
                <span className="ml-2 font-medium">{duration} minutes</span>
              </div>
              <div className="flex items-center text-sm">
                <Users size={14} className="text-gray-400 mr-2" />
                <span className="text-gray-600">Max Participants:</span>
                <span className="ml-2 font-medium">{maxParticipants}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-center">
          <button
            type="submit"
            className="btn-primary inline-flex items-center px-8 py-4 text-lg"
          >
            Create Study Room
            <ArrowRight className="ml-2" size={20} />
          </button>
        </div>
      </form>

      {/* Quick Tips */}
      <div className="mt-12 p-6 bg-yellow-50 rounded-xl">
        <h3 className="text-lg font-bold text-gray-800 mb-3">💡 Tips for a Great Study Session</h3>
        <ul className="space-y-2 text-sm text-gray-600">
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span>Choose a descriptive name so friends can easily find your room</span>
          </li>
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span>Set appropriate duration based on your study goals</span>
          </li>
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span>Use private rooms for exam preparation or sensitive discussions</span>
          </li>
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span>Share the room link with your study group via email or messaging apps</span>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default CreateRoom;