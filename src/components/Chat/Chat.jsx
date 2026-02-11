import React, { useState, useEffect, useRef } from 'react';
import { socket } from '../../service/socket';
import { 
  Send, Smile, Paperclip, Mic
} from 'lucide-react';

const Chat = ({ roomId, username }) => {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [users, setUsers] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [typingUsers, setTypingUsers] = useState([]);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    // Join room
    socket.emit('join-chat', { roomId, username });
    
    // Listen for messages
    socket.on('receive-message', (message) => {
      setMessages(prev => [...prev, message]);
    });
    
    // Listen for typing indicators
    socket.on('user-typing', (data) => {
      if (data.username !== username) {
        setTypingUsers(prev => {
          const newTypingUsers = prev.filter(u => u.username !== data.username);
          if (data.isTyping) {
            return [...newTypingUsers, data];
          }
          return newTypingUsers;
        });
      }
    });
    
    // Listen for user updates
    socket.on('update-users', (userList) => {
      setUsers(userList);
    });
    
    // Load chat history
    socket.on('chat-history', (history) => {
      setMessages(history || []);
    });
    
    return () => {
      socket.off('receive-message');
      socket.off('user-typing');
      socket.off('update-users');
      socket.off('chat-history');
    };
  }, [roomId, username]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (inputMessage.trim()) {
      const messageData = {
        roomId,
        message: inputMessage.trim(),
        username,
        timestamp: new Date().toISOString()
      };
      
      socket.emit('send-message', messageData);
      setInputMessage('');
      setIsTyping(false);
      socket.emit('typing', { roomId, username, isTyping: false });
    }
  };

  const handleTyping = () => {
    if (!isTyping) {
      setIsTyping(true);
      socket.emit('typing', { roomId, username, isTyping: true });
    }
    
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      socket.emit('typing', { roomId, username, isTyping: false });
    }, 1000);
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString([], {
      month: 'short',
      day: 'numeric'
    });
  };

  const groupMessagesByDate = () => {
    const groups = {};
    messages.forEach(msg => {
      const date = new Date(msg.timestamp).toDateString();
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(msg);
    });
    return groups;
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const messageData = {
          roomId,
          message: `📎 ${file.name}`,
          username,
          timestamp: new Date().toISOString(),
          file: {
            name: file.name,
            type: file.type,
            size: file.size,
            url: reader.result
          }
        };
        socket.emit('send-message', messageData);
      };
      reader.readAsDataURL(file);
    }
  };

  const renderMessage = (msg, isOwnMessage) => (
    <div
      key={msg.id || msg.timestamp}
      className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'} mb-3`}
    >
      <div className={`max-w-xs lg:max-w-md ${isOwnMessage ? 'order-2' : 'order-1'}`}>
        {!isOwnMessage && (
          <div className="flex items-center mb-1">
            <div className="w-6 h-6 rounded-full bg-primary-500 flex items-center justify-center text-white text-xs mr-2">
              {msg.username?.charAt(0).toUpperCase()}
            </div>
            <span className="text-sm font-medium text-gray-700">{msg.username}</span>
            <span className="text-xs text-gray-500 ml-2">{formatTime(msg.timestamp)}</span>
          </div>
        )}
        
        <div
          className={`rounded-2xl px-4 py-2 ${
            isOwnMessage
              ? 'bg-primary-500 text-white rounded-br-none'
              : 'bg-gray-100 text-gray-800 rounded-bl-none'
          }`}
        >
          {msg.file ? (
            <div className="flex items-center space-x-2">
              <Paperclip size={16} />
              <a
                href={msg.file.url}
                download={msg.file.name}
                className="underline hover:no-underline"
              >
                {msg.message}
              </a>
              <span className="text-xs opacity-75">
                ({Math.round(msg.file.size / 1024)}KB)
              </span>
            </div>
          ) : (
            <p>{msg.message}</p>
          )}
        </div>
        
        {isOwnMessage && (
          <div className="text-right mt-1">
            <span className="text-xs text-gray-500">{formatTime(msg.timestamp)}</span>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-800">Study Chat</h2>
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <div className="flex items-center">
            <div className="w-2 h-2 rounded-full bg-green-500 mr-2"></div>
            <span>{users.length} online</span>
          </div>
        </div>
      </div>

      {/* Chat Container */}
      <div className="flex flex-col h-[500px]">
        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 bg-gray-50 rounded-lg mb-4">
          {messages.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <Send className="text-gray-400" size={24} />
              </div>
              <h3 className="text-lg font-medium text-gray-700 mb-2">No messages yet</h3>
              <p className="text-gray-500">Start the conversation with your study group!</p>
            </div>
          ) : (
            Object.entries(groupMessagesByDate()).map(([date, dateMessages]) => (
              <div key={date}>
                <div className="text-center my-4">
                  <span className="px-4 py-1 bg-gray-200 text-gray-600 text-sm rounded-full">
                    {formatDate(dateMessages[0].timestamp)}
                  </span>
                </div>
                {dateMessages.map((msg) => 
                  renderMessage(msg, msg.username === username)
                )}
              </div>
            ))
          )}
          
          {/* Typing Indicator */}
          {typingUsers.length > 0 && (
            <div className="flex items-center space-x-2 text-gray-500 text-sm italic">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-75" />
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150" />
              </div>
              <span>
                {typingUsers.map(u => u.username).join(', ')}
                {typingUsers.length === 1 ? ' is' : ' are'} typing...
              </span>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <form onSubmit={sendMessage} className="space-y-2">
          <div className="flex items-end space-x-2">
            {/* File Upload */}
            <label className="p-3 bg-gray-100 hover:bg-gray-200 rounded-lg cursor-pointer transition-colors">
              <Paperclip size={20} className="text-gray-600" />
              <input
                type="file"
                onChange={handleFileUpload}
                className="hidden"
                accept=".pdf,.doc,.docx,.txt,.jpg,.png"
              />
            </label>
            
            {/* Message Input */}
            <div className="flex-1 relative">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => {
                  setInputMessage(e.target.value);
                  handleTyping();
                }}
                placeholder="Type your message here..."
                className="input-field pr-12"
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage(e);
                  }
                }}
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <Smile size={20} />
              </button>
            </div>
            
            {/* Send Button */}
            <button
              type="submit"
              disabled={!inputMessage.trim()}
              className="p-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Send size={20} />
            </button>
          </div>
          
          {/* Quick Actions */}
          <div className="flex items-center justify-between text-sm text-gray-500">
            <div className="flex items-center space-x-4">
              <button type="button" className="flex items-center hover:text-gray-700">
                <Mic size={16} className="mr-1" />
                <span>Voice</span>
              </button>
              <button type="button" className="flex items-center hover:text-gray-700">
                <Paperclip size={16} className="mr-1" />
                <span>Attach</span>
              </button>
            </div>
            <div className="text-xs">
              Press <kbd className="px-2 py-1 bg-gray-100 rounded">Enter</kbd> to send
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Chat;