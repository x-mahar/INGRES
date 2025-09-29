import React, { useState, useEffect } from "react";
import { MessageCircle, X, Minimize2, Droplets } from "lucide-react";
import GroundwaterStatusSection from "./sections/GroundwaterStatusSection/GroundwaterStatusSection";


export const Frame = () => {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);

  const toggleChat = () => {
    setIsChatOpen(!isChatOpen);
    if (isMinimized) setIsMinimized(false);
  };

  const minimizeChat = () => {
    setIsMinimized(true);
  };

  const closeChat = () => {
    setIsChatOpen(false);
    setIsMinimized(false);
  };

  return (
    <div className={`relative h-screen w-full overflow-x-hidden chatbot-bg ${isChatOpen ? 'chat-open' : ''}`}>
      <img src="/Home.png" alt="Background" className="w-full h-full object-cover" />
      {/* Chatbot Interface */}
      {isChatOpen && (
        <div
          className={`fixed bottom-0 right-0 transition-all duration-300 ease-in-out chatbot-content ${
            isMinimized ? 'w-80 h-16' : 'w-80 h-96 sm:w-96 sm:h-[500px]'
          }`}
          style={{
            position: 'fixed',
            bottom: '0px',
            right: '0px',
            left: 'auto',
            top: 'auto',
            transform: 'none',
            margin: '0',
            maxWidth: 'calc(100vw - 1rem)',
            minWidth: '320px',
            maxHeight: 'calc(100vh - 2rem)'
          }}
        >
          <div className="bg-white rounded-lg shadow-xl h-full flex flex-col border border-gray-300 overflow-hidden">
            {/* Chat Header */}
            {!isMinimized && (
              <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-slate-800 text-white rounded-t-lg flex-shrink-0">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                    <Droplets className="w-5 h-5 text-slate-800" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white text-sm">INGRES Assistant</h3>
                    <p className="text-xs opacity-75 text-gray-200">Groundwater Information</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={minimizeChat}
                    className="p-1 hover:bg-gray-700 rounded transition-colors text-white"
                  >
                    <Minimize2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={closeChat}
                    className="p-1 hover:bg-gray-700 rounded transition-colors text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Chat Content */}
            <div className={`flex-1 min-h-0 ${isMinimized ? 'hidden' : 'block'}`}>
              <GroundwaterStatusSection
                isMobile={false}
                isSidebarOpen={false}
                onToggleSidebar={() => {}}
              />
            </div>

            {/* Minimized State */}
            {isMinimized && (
              <div
                className="flex items-center justify-between p-3 cursor-pointer hover:bg-gray-700 transition-colors flex-shrink-0 bg-slate-800 border-t border-gray-600 text-white"
                onClick={() => setIsMinimized(false)}
              >
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-6 bg-slate-800 rounded-full flex items-center justify-center">
                    <Droplets className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-sm text-white">Open Chat</span>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    closeChat();
                  }}
                  className="p-1 hover:bg-gray-600 rounded transition-colors text-white"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Floating Chat Button - Hidden when chat is open */}
      {!isChatOpen && (
        <button
          onClick={toggleChat}
          className="fixed bottom-6 right-6 z-50 w-12 h-12 rounded-full shadow-lg transition-all duration-300 ease-in-out transform hover:scale-105 classic-button"
          style={{
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
            position: 'fixed',
            bottom: '24px',
            right: '24px'
          }}
        >
          <Droplets className="w-5 h-5 text-white mx-auto" />
        </button>
      )}

      <div className="absolute inset-0 flex  justify-center pointer-events-none bg-black/30 chatbot-content">
        {/* Navbar-style background */}
        <div className="absolute top-0 left-0 right-0 h-32 bg-white/30"></div>

        {/* Welcome message content */}
        <div className="relative z-10 text-center text-slate-800 drop-shadow-lg mt-8">
          <h1 className="text-2xl md:text-4xl font-serif  font-bold mb-2 opacity-95">
            Welcome to INGRES
          </h1>
          <p className="text-sm md:text-base font-bold opacity-85 mb-4 ">
            Groundwater Information System
          </p>
        </div>
      </div>
      <style jsx>{`
        // .chatbot-bg {
        //   position: relative;
        //   font-family: 'Georgia', 'Times New Roman', serif;
        // }

        // .chatbot-bg img {
        //   position: fixed;
        //   top: 0;
        //   left: 0;
        //   width: 100%;
        //   height: 100%;
        //   object-fit: cover;
        //   z-index: 1;
        //   opacity: 1;
        //   transition: opacity 0.4s ease-in-out;
        // }

        // .chatbot-bg.chat-open img {
        //   opacity: 0.2;
        // }

        // .chatbot-content {
        //   position: relative;
        //   z-index: 2;
        // }

        .chat-scroll-container {
          overflow-y: auto !important;
          scroll-behavior: smooth;
        }

        .chat-scroll-container::-webkit-scrollbar {
          width: 8px;
        }

        .chat-scroll-container::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 4px;
        }

        .chat-scroll-container::-webkit-scrollbar-thumb {
          background: #888;
          border-radius: 4px;
        }

        .chat-scroll-container::-webkit-scrollbar-thumb:hover {
          background: #555;
        }

        .classic-button {
          background: linear-gradient(135deg, #2c3e50 0%, #34495e 100%);
          border: 2px solid #1a252f;
          box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
        }

        .classic-button:hover {
          background: linear-gradient(135deg, #34495e 0%, #2c3e50 100%);
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
        }
      `}</style>
    </div>
  );
};

export default Frame;
