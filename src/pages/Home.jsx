import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, Clock, Video, FileText, 
  PenTool, Share2, Zap, ArrowRight 
} from 'lucide-react';

const Home = () => {
  const features = [
    {
      icon: <Users className="text-blue-500" size={24} />,
      title: "Real-time Collaboration",
      description: "Study together with live whiteboard, chat, and document sharing"
    },
    {
      icon: <Clock className="text-green-500" size={24} />,
      title: "Pomodoro Timer",
      description: "Stay focused with built-in study timer and break reminders"
    },
    {
      icon: <Video className="text-purple-500" size={24} />,
      title: "Video Calls",
      description: "Integrated video chat for face-to-face study sessions"
    },
    {
      icon: <FileText className="text-orange-500" size={24} />,
      title: "Shared Documents",
      description: "Collaborate on notes and documents in real-time"
    },
    {
      icon: <PenTool className="text-pink-500" size={24} />,
      title: "Interactive Whiteboard",
      description: "Draw, write, and brainstorm together on a shared canvas"
    },
    {
      icon: <Share2 className="text-teal-500" size={24} />,
      title: "Resource Sharing",
      description: "Upload and share study materials with your group"
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Hero Section */}
      <div className="text-center py-12 lg:py-20">
        <div className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-primary-50 to-blue-50 rounded-full mb-6">
          <Zap className="text-primary-600 mr-2" size={16} />
          <span className="text-sm font-medium text-primary-700">Now with Video Calls</span>
        </div>
        
        <h1 className="text-4xl lg:text-6xl font-bold text-gray-900 mb-6">
          Study Smarter, 
          <span className="bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent"> Together</span>
        </h1>
        
        <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-10">
          The ultimate collaborative platform for students. Share ideas, work on projects, 
          and learn together in real-time with interactive tools designed for modern education.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/create"
            className="btn-primary inline-flex items-center justify-center"
          >
            Create Study Room
            <ArrowRight className="ml-2" size={18} />
          </Link>
          <Link
            to="/dashboard"
            className="btn-secondary inline-flex items-center justify-center"
          >
            View Dashboard
          </Link>
        </div>
      </div>

      {/* Features Grid */}
      <div className="py-12">
        <h2 className="text-3xl font-bold text-center mb-12">Everything You Need to Study Together</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className="card hover:shadow-xl transition-shadow duration-300 hover:-translate-y-1"
            >
              <div className="mb-4">
                {feature.icon}
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">{feature.title}</h3>
              <p className="text-gray-600">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* How It Works */}
      <div className="py-12 bg-gradient-to-br from-gray-50 to-white rounded-3xl p-8">
        <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="w-16 h-16 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
              1
            </div>
            <h3 className="text-xl font-bold mb-2">Create a Room</h3>
            <p className="text-gray-600">Start a new study session in seconds</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
              2
            </div>
            <h3 className="text-xl font-bold mb-2">Invite Friends</h3>
            <p className="text-gray-600">Share the link with your study group</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
              3
            </div>
            <h3 className="text-xl font-bold mb-2">Collaborate</h3>
            <p className="text-gray-600">Use all tools together in real-time</p>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="text-center py-16">
        <div className="bg-gradient-to-r from-primary-500 to-purple-500 rounded-2xl p-8 lg:p-12 text-white">
          <h2 className="text-3xl font-bold mb-4">Ready to Study Together?</h2>
          <p className="text-lg opacity-90 mb-8 max-w-2xl mx-auto">
            Join thousands of students who are already using CollabStudy to ace their exams and projects.
          </p>
          <Link
            to="/create"
            className="inline-flex items-center px-8 py-3 bg-white text-primary-600 font-bold rounded-lg hover:bg-gray-100"
          >
            Get Started Free
            <ArrowRight className="ml-2" size={20} />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Home;