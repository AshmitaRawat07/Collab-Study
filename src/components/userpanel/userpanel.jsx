import React, { useState, useEffect } from 'react';
import { socket } from '../../service/socket';
import { 
  Users, Video, Mic, Share2, 
  Copy, UserPlus, Volume2, VolumeX 
} from 'lucide-react';

const UsersPanel = ({ roomId, username }) => {
  const [users, setUsers] = useState([]);
  const [isAudioMuted, setIsAudioMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [showInvite, setShowInvite] = useState(false);

  useEffect(() => {
    socket.emit('join-room', { roomId, username });
    
    socket.on('update-users', (userList) => {
      setUsers(userList);
    });
    
    return () => {
      socket.off('update-users');
    };
  }, [roomId, username]);

  const copyRoomLink = () => {
    const roomLink = `${window.location.origin}/room/${roomId}`;
    navigator.clipboard.writeText(roomLink);
    alert('Room link copied to clipboard!');
  };

  const inviteByEmail = () => {
    const email = prompt('Enter email address to invite:');
    if (email) {
      // In a real app, you would send an email invitation here
      alert(`Invitation sent to ${email}`);
    }
  };

  const toggleAudio = () => {
    setIsAudioMuted(!isAudioMuted);
    // In a real app, you would toggle the actual audio stream here
  };

  const toggleVideo = () => {
    setIsVideoOff(!isVideoOff);
    // In a real app, you would toggle the actual video stream here
  };

  const startVideoCall = () => {
    alert('Video call feature would be implemented with WebRTC');
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <Users className="text-primary-600" size={20} />
          <h2 className="text-xl font-bold text-gray-800">Study Group</h2>
        </div>
        <span className="px-3 py-1 bg-primary-100 text-primary-700 text-sm font-medium rounded-full">
          {users.length} online
        </span>
      </div>

      {/* Users List */}
      <div className="space-y-3 mb-6 max-h-60 overflow-y-auto">
        {users.map((user, index) => (
          <div
            key={user.id || index}
            className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <div className="flex items-center space-x-3">
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white font-medium">
                  {user.username?.charAt(0).toUpperCase() || 'U'}
                </div>
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
              </div>
              <div>
                <div className="font-medium text-gray-800">
                  {user.username}
                  {user.username === username && (
                    <span className="ml-2 text-xs bg-primary-100 text-primary-700 px-2 py-0.5 rounded">You</span>
                  )}
                </div>
                <div className="text-xs text-gray-500">
                  {user.status || 'Online'}
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button className="p-1.5 hover:bg-gray-200 rounded">
                <Video size={16} />
              </button>
              <button className="p-1.5 hover:bg-gray-200 rounded">
                <Mic size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Media Controls */}
      <div className="mb-6">
        <h3 className="text-sm font-medium text-gray-700 mb-3">Media Controls</h3>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={toggleAudio}
            className={`flex items-center justify-center space-x-2 py-3 rounded-lg ${
              isAudioMuted 
                ? 'bg-red-100 text-red-700 hover:bg-red-200' 
                : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
            }`}
          >
            {isAudioMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            <span className="font-medium">{isAudioMuted ? 'Unmute' : 'Mute'}</span>
          </button>
          <button
            onClick={toggleVideo}
            className={`flex items-center justify-center space-x-2 py-3 rounded-lg ${
              isVideoOff 
                ? 'bg-red-100 text-red-700 hover:bg-red-200' 
                : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
            }`}
          >
            <Video size={18} />
            <span className="font-medium">{isVideoOff ? 'Start Video' : 'Stop Video'}</span>
          </button>
        </div>
      </div>

      {/* Invite Section */}
      <div className="space-y-3">
        <button
          onClick={() => setShowInvite(!showInvite)}
          className="w-full flex items-center justify-center space-x-2 py-3 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium"
        >
          <UserPlus size={18} />
          <span>Invite People</span>
        </button>

        {showInvite && (
          <div className="p-4 bg-gray-50 rounded-lg space-y-3 animate-slideDown">
            <div className="space-y-2">
              <div className="text-sm font-medium text-gray-700">Room Link</div>
              <div className="flex items-center space-x-2">
                <code className="flex-1 p-2 bg-white border rounded text-sm truncate">
                  {window.location.origin}/room/{roomId}
                </code>
                <button
                  onClick={copyRoomLink}
                  className="p-2 bg-primary-500 text-white rounded hover:bg-primary-600"
                >
                  <Copy size={16} />
                </button>
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="text-sm font-medium text-gray-700">Quick Actions</div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={inviteByEmail}
                  className="py-2 bg-white border rounded hover:bg-gray-50 text-sm"
                >
                  Email Invite
                </button>
                <button
                  onClick={startVideoCall}
                  className="py-2 bg-primary-500 text-white rounded hover:bg-primary-600 text-sm"
                >
                  Start Video Call
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Room Info */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="flex items-center justify-between text-sm">
          <div className="text-gray-600">Room ID:</div>
          <code className="font-mono bg-gray-100 px-2 py-1 rounded">{roomId}</code>
        </div>
      </div>
    </div>
  );
};

export default UsersPanel;