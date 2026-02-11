import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import Whiteboard from '../components/Whiteboard/Whiteboard';
import Chat from '../components/Chat/Chat';
import StudyTimer from '../components/Timer/StudyTimer';
import UsersPanel from '../components/userpanel/userpanel';
import DocumentEditor from '../components/DocumentEditor/DocumentEditor';
import { 
  FileText, MessageSquare, 
  Users, Clock, PenTool, 
  Maximize2, Minimize2 
} from 'lucide-react';

const StudyRoom = () => {
  const { roomId } = useParams();
  const [username, setUsername] = useState(() => {
    return localStorage.getItem('username') || 'Anonymous';
  });
  const [activeTool, setActiveTool] = useState('whiteboard');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showUsernameModal, setShowUsernameModal] = useState(!username || username === 'Anonymous');

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(console.log);
    } else {
      document.exitFullscreen();
    }
  };

  const handleUsernameSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newUsername = formData.get('username');
    if (newUsername.trim()) {
      setUsername(newUsername.trim());
      localStorage.setItem('username', newUsername.trim());
      setShowUsernameModal(false);
    }
  };

  const tools = [
    { id: 'whiteboard', icon: <PenTool size={18} />, label: 'Whiteboard' },
    { id: 'document', icon: <FileText size={18} />, label: 'Documents' },
    { id: 'chat', icon: <MessageSquare size={18} />, label: 'Chat' },
    { id: 'users', icon: <Users size={18} />, label: 'Participants' },
    { id: 'timer', icon: <Clock size={18} />, label: 'Timer' },
  ];

  const renderActiveTool = () => {
    switch (activeTool) {
      case 'whiteboard':
        return <Whiteboard roomId={roomId} username={username} />;
      case 'document':
        return <DocumentEditor roomId={roomId} username={username} />;
      case 'chat':
        return <Chat roomId={roomId} username={username} />;
      case 'users':
        return <UsersPanel roomId={roomId} username={username} />;
      case 'timer':
        return <StudyTimer />;
      default:
        return <Whiteboard roomId={roomId} username={username} />;
    }
  };

  if (showUsernameModal) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-xl shadow-lg max-w-md w-full">
          <div className="text-center mb-6">
            <div className="w-16 h-16 mx-auto bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center mb-4">
              <Users className="text-white" size={24} />
            </div>
            <h2 className="text-2xl font-bold text-gray-800">Join Study Room</h2>
            <p className="text-gray-600 mt-2">Enter your name to join the collaboration</p>
          </div>
          <form onSubmit={handleUsernameSubmit}>
            <div className="mb-6">
              <label className="block text-gray-700 mb-2">Your Name</label>
              <input
                type="text"
                name="username"
                defaultValue={username}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Enter your name"
                autoFocus
              />
              <p className="text-sm text-gray-500 mt-2">
                This name will be visible to other participants
              </p>
            </div>
            <button
              type="submit"
              className="w-full bg-primary-500 text-white py-3 rounded-lg hover:bg-primary-600 font-medium transition-colors"
            >
              Join Room
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-gray-50 ${isFullscreen ? 'p-0' : 'p-4'}`}>
      <div className={`${isFullscreen ? 'h-screen' : 'max-w-7xl mx-auto'}`}>
        {/* Header */}
        <div className={`flex flex-col lg:flex-row lg:items-center justify-between mb-6 ${isFullscreen ? 'p-4 bg-white border-b' : ''}`}>
          <div className="mb-4 lg:mb-0">
            <h1 className="text-2xl font-bold text-gray-800">Study Room</h1>
            <div className="flex items-center mt-1 text-sm text-gray-600">
              <code className="bg-gray-100 px-2 py-1 rounded mr-3">ID: {roomId}</code>
              <div className="flex items-center">
                <div className="w-2 h-2 rounded-full bg-green-500 mr-2"></div>
                <span>Live • Connected as {username}</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <button
              onClick={toggleFullscreen}
              className="p-2 hover:bg-gray-100 rounded-lg"
              title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
            >
              {isFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
            </button>
            <button
              onClick={() => setShowUsernameModal(true)}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Change Name
            </button>
            <button
              onClick={() => navigator.clipboard.writeText(window.location.href)}
              className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600"
            >
              Copy Invite Link
            </button>
          </div>
        </div>

        {/* Tool Navigation */}
        <div className="flex overflow-x-auto mb-6 bg-white rounded-lg border p-1">
          {tools.map((tool) => (
            <button
              key={tool.id}
              onClick={() => setActiveTool(tool.id)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-colors whitespace-nowrap ${
                activeTool === tool.id
                  ? 'bg-primary-50 text-primary-700'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              {tool.icon}
              <span className="font-medium">{tool.label}</span>
            </button>
          ))}
        </div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Column - Main Tool */}
          <div className={`${activeTool === 'chat' || activeTool === 'users' || activeTool === 'timer' ? 'lg:col-span-2' : 'lg:col-span-3'}`}>
            {renderActiveTool()}
          </div>

          {/* Right Column - Side Tools */}
          {(activeTool === 'chat' || activeTool === 'users' || activeTool === 'timer') && (
            <div className="space-y-6">
              {activeTool !== 'timer' && <StudyTimer />}
              {activeTool !== 'users' && <UsersPanel roomId={roomId} username={username} />}
              {activeTool !== 'chat' && <Chat roomId={roomId} username={username} />}
            </div>
          )}
        </div>

        {/* Quick Actions Bar */}
        <div className="fixed bottom-6 right-6 flex flex-col space-y-2">
          <button
            onClick={() => setActiveTool('whiteboard')}
            className="p-3 bg-white rounded-full shadow-lg hover:shadow-xl"
            title="Whiteboard"
          >
            <PenTool size={20} />
          </button>
          <button
            onClick={() => setActiveTool('document')}
            className="p-3 bg-white rounded-full shadow-lg hover:shadow-xl"
            title="Documents"
          >
            <FileText size={20} />
          </button>
          <button
            onClick={() => setActiveTool('chat')}
            className="p-3 bg-white rounded-full shadow-lg hover:shadow-xl"
            title="Chat"
          >
            <MessageSquare size={20} />
          </button>
          <button
            onClick={toggleFullscreen}
            className="p-3 bg-primary-500 text-white rounded-full shadow-lg hover:bg-primary-600"
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default StudyRoom;