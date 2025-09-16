import React, { useState, useRef, useEffect } from "react";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "../../../../components/ui/avatar";
import { Button } from "../../../../components/ui/button";
import { Card, CardContent } from "../../../../components/ui/card";
import { Input } from "../../../../components/ui/input";
import { ScrollArea } from "../../../../components/ui/scroll-area";
import { Separator } from "../../../../components/ui/separator";
import { ChevronRightIcon, MessageSquarePlusIcon, History, X, ChevronLeftIcon, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { queryGroundwater } from "../../../../services/api";


// const Message = ({ role, content, data }) => {
//   if (role === 'user') {
//     return (
//       <div className="flex items-start gap-4 justify-end mb-4">
//         <Card className="max-w-[80%] bg-blue-50 border-blue-100">
//           <CardContent className="p-4">
//             <div className="text-gray-800">{content}</div>
//           </CardContent>
//         </Card>
//         <Avatar className="w-8 h-8 flex-shrink-0">
//           <AvatarFallback className="bg-blue-100 text-blue-600">U</AvatarFallback>
//         </Avatar>
//       </div>
//     );
//   }

//   const renderDataContent = () => {
//     if (!data) return null;
    
//     // If data is a string, display it directly
//     if (typeof data === 'string') {
//       return (
//         <div className="mt-4 p-3 bg-slate-100 rounded-md">
//           <div className="text-sm">{data}</div>
//         </div>
//       );
//     }
    
//     // If data has results array, display each result
//     if (data.results && Array.isArray(data.results)) {
//       return (
//         <div className="mt-4">
//           {data.results.map((result, index) => (
//             <div key={index} className="p-3 bg-slate-100 rounded-md mb-3">
//               <h4 className="font-semibold mb-3 text-gray-800">Groundwater Data:</h4>
//               <div className="space-y-2">
//                 {Object.entries(result).map(([key, value]) => (
//                   <div key={key} className="flex flex-col">
//                     <span className="font-semibold capitalize text-gray-700">
//                       {key.replace(/_/g, ' ')}:
//                     </span>
//                     <span className="text-gray-900 ml-2">{value}</span>
//                   </div>
//                 ))}
//               </div>
//             </div>
//           ))}
//         </div>
//       );
//     }
    
//     // If data is a regular object, display its values with each field on a new line
//     return (
//       <div className="mt-4 p-3 bg-slate-100 rounded-md">
//         <h4 className="font-semibold mb-3 text-gray-800">Groundwater Data:</h4>
//         <div className="space-y-2">
//           {Object.entries(data).map(([key, value]) => (
//             <div key={key} className="flex flex-col">
//               <span className="font-semibold capitalize text-gray-700">
//                 {key.replace(/_/g, ' ')}:
//               </span>
//               <span className="text-gray-900 ml-2">
//                 {typeof value === 'object' ? JSON.stringify(value) : value}
//               </span>
//             </div>
//           ))}
//         </div>
//       </div>
//     );
//   };

//   return (
//     <div className="flex items-start gap-4 mb-4">
//       <Avatar className="w-8 h-8 flex-shrink-0">
//         <AvatarImage src="https://c.animaapp.com/mfdg19mjyz3AIn/img/overlay.svg" />
//         <AvatarFallback>AI</AvatarFallback>
//       </Avatar>
//       <div className="flex-1 max-w-[80%]">
//         <Card className="bg-slate-100 border-slate-200">
//           <CardContent className="p-4">
//             <div className="text-gray-800 whitespace-pre-wrap">
//               {content}
//               {renderDataContent()}
//             </div>
//           </CardContent>
//         </Card>
//       </div>
//     </div>
//   );
// };
const Message = ({ role, content, data, isMobile = false }) => {
  if (role === 'user') {
    return (
      <div className="flex items-start gap-2 sm:gap-4 justify-end mb-4">
        <div className="max-w-[calc(100%-3rem)] sm:max-w-[80%]">
          <Card className="bg-blue-50 border-blue-100">
            <CardContent className="p-3 sm:p-4">
              <div className="text-gray-800 text-sm sm:text-base">{content}</div>
            </CardContent>
          </Card>
        </div>
        <Avatar className="w-8 h-8 flex-shrink-0">
          <AvatarFallback className="bg-blue-100 text-blue-600 text-xs sm:text-sm">U</AvatarFallback>
        </Avatar>
      </div>
    );
  }

  const renderDataContent = () => {
    if (!data) return null;
    
    // Handle the specific API response format
    if (data.parsed || (data.results && Array.isArray(data.results))) {
      return (
        <div className="mt-4">
          {/* Display parsed query information if available */}
          {data.parsed && Object.keys(data.parsed).length > 0 && (
            <div className="p-3 bg-slate-100 rounded-md mb-4">
              <h4 className="font-semibold mb-3 text-gray-800">Your Query:</h4>
              <div className="space-y-2">
                {Object.entries(data.parsed)
                  .filter(([key]) => key !== 'state') // Exclude state from parsed query display
                  .map(([key, value]) => (
                    <div key={key} className="flex flex-col">
                      <span className="font-semibold capitalize text-gray-700">
                        {key.replace(/_/g, ' ')}:
                      </span>
                      <span className="text-gray-900 ml-2">{value}</span>
                    </div>
                  ))
                }
              </div>
            </div>
          )}
          
          {/* Display results in a table format for better readability */}
          {data.results && data.results.length > 0 && (
            <>
              <h4 className="font-semibold mb-3 text-gray-800">Groundwater Data Results:</h4>
              <div className="overflow-x-auto">
                <table className="min-w-full bg-white border border-gray-200 rounded-md">
                  <thead>
                    <tr className="bg-slate-100">
                      {['state', 'year', 'extraction_bcm', 'resource_bcm', 'stage_percent'].map((key) => (
                        <th 
                          key={key} 
                          className="px-4 py-2 text-left font-semibold text-gray-700 capitalize border-b border-gray-200"
                        >
                          {key.replace(/_/g, ' ')}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.results.map((result, index) => (
                      <tr key={index} className={index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                        {['state', 'year', 'extraction_bcm', 'resource_bcm', 'stage_percent'].map((key) => (
                          <td key={key} className="px-4 py-2 border-b border-gray-200 text-gray-900">
                            {result[key]}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      );
    }
    
    // If data is a string, display it directly
    if (typeof data === 'string') {
      return (
        <div className="mt-4 p-3 bg-slate-100 rounded-md">
          <div className="text-sm">{data}</div>
        </div>
      );
    }
    
    // If data is a regular object, display its values with each field on a new line
    return (
      <div className="mt-4 p-3 bg-slate-100 rounded-md">
        <h4 className="font-semibold mb-3 text-gray-800">Groundwater Data:</h4>
        <div className="space-y-2">
          {Object.entries(data).map(([key, value]) => (
            <div key={key} className="flex flex-col">
              <span className="font-semibold capitalize text-gray-700">
                {key.replace(/_/g, ' ')}:
              </span>
              <span className="text-gray-900 ml-2">
                {typeof value === 'object' ? JSON.stringify(value) : value}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="flex items-start gap-2 sm:gap-4 mb-4">
      <Avatar className="w-8 h-8 flex-shrink-0">
        <AvatarImage src="https://c.animaapp.com/mfdg19mjyz3AIn/img/overlay.svg" />
        <AvatarFallback className="text-xs sm:text-sm">AI</AvatarFallback>
      </Avatar>
      <div className="flex-1 max-w-[calc(100%-3rem)] sm:max-w-[80%]">
        <Card className="bg-slate-100 border-slate-200">
          <CardContent className="p-3 sm:p-4">
            <div className="text-gray-800 whitespace-pre-wrap text-sm sm:text-base">
              {content}
              {renderDataContent()}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

const InfoSection = ({ 
  recentSearches = [], 
  onSearchClick, 
  onNewChat, 
  onClearRecent,
  isSidebarOpen = true,
  onToggleSidebar,
  currentSessionId
}) => {
  if (!isSidebarOpen) {
    return null; // Don't render anything when sidebar is closed
  }

  return (
    <aside className="w-72 sm:w-80 h-full bg-slate-100 flex flex-col relative border-r border-gray-200">
      {/* Header - Fixed */}
      <header className="flex items-center p-3 sm:p-4 gap-3 flex-shrink-0 border-b border-gray-200">
        <img
          className="w-8 h-8 sm:w-10 sm:h-10"
          alt="INGRES Logo"
          src="https://c.animaapp.com/mfdg19mjyz3AIn/img/overlay-1.svg"
        />
        <h1 className="font-inter font-normal text-gray-800 text-base sm:text-lg">
          INGRES
        </h1>
      </header>

      {/* New Chat Button - Fixed */}
      <div className="px-3 sm:px-4 py-2 flex-shrink-0">
        <Button 
          className="w-full h-10 sm:h-11 bg-teal-500 hover:bg-teal-600 rounded-lg flex items-center justify-center sm:justify-start gap-2 sm:gap-3 px-3"
          onClick={onNewChat}
        >
          <MessageSquarePlusIcon className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
          <span className="font-inter font-medium text-white text-xs sm:text-sm">
            New Chat
          </span>
        </Button>
      </div>

      {/* Recent Searches Section */}
      {/* {recentSearches.length > 0 && (
        <div className="px-4 mb-4 flex-shrink-0">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-inter font-medium text-gray-700 text-sm flex items-center gap-2">
              <History className="w-4 h-4 text-teal-500" />
              Recent Searches
            </h3>
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0 text-gray-500 hover:text-gray-700"
              onClick={onClearRecent}
              title="Clear all recent searches"
            >
              <X className="w-3 h-3" />
            </Button>
          </div>
          <div className="space-y-2">
            {recentSearches.slice(0, 5).map((search, index) => (
              <Button
                key={index}
                variant="outline"
                className={`w-full justify-start text-left h-9 sm:h-10 px-2 sm:px-3 py-1.5 text-xs sm:text-sm font-normal rounded-lg ${
                  search.id === currentSessionId 
                    ? 'bg-teal-50 text-teal-700 border-teal-200' 
                    : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900 hover:border-gray-200'
                }`}
                onClick={() => onSearchClick(search)}
              >
                <span className="truncate"> {search.title}</span>
              </Button>
            ))}
          </div>
        </div>
      )}

      <Separator className="border-gray-300" />

      {/* Scrollable Chat History */}
      <ScrollArea className="flex-1 px-2 sm:px-4 py-2">
        {recentSearches.length > 0 ? (
          <div className="space-y-1">
            {recentSearches.map((session) => (
              <div 
                key={session.id}
                className={`flex items-center justify-between cursor-pointer rounded p-2 transition-colors ${
                  currentSessionId === session.id ? 'bg-gray-200' : 'hover:bg-gray-100'
                }`}
                onClick={() => onSearchClick(session)}
              >
                <div className="flex-1 min-w-0">
                  <div className="font-inter font-medium text-gray-800 text-sm leading-tight truncate">
                    {session.title.length > 30 
                      ? `${session.title.charAt(0).toUpperCase() + session.title.slice(1).substring(0, 29)}...` 
                      : session.title.charAt(0).toUpperCase() + session.title.slice(1)}
                  </div>
                </div>
                <ChevronRightIcon className="w-4 h-4 text-gray-400 flex-shrink-0 ml-2" />
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500 italic ml-2">Your search history will appear here</p>
        )}
      </ScrollArea>

      {/* Fixed User Profile Section at bottom */}
      <div className=" flex-shrink-0">
        <Separator className="border-gray-300" />
        <div className="p-4">
          <div className="flex items-center gap-3 cursor-pointer hover:bg-gray-200 rounded-lg p-3 transition-colors">
            <Avatar className="w-9 h-9">
              <AvatarImage
                src="https://c.animaapp.com/mfdg19mjyz3AIn/img/user-profile.png"
                alt="Rajan"
                className="object-cover"
              />
              <AvatarFallback className="bg-gray-300 text-gray-600">
                R
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="font-inter font-medium text-gray-800 text-sm">
                Rajan
              </div>
              <div className="font-inter font-normal text-gray-600 text-xs">
                Log out
              </div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export const GroundwaterStatusSection = ({ 
  isMobile = false, 
  isSidebarOpen = true, 
  onToggleSidebar = () => {} 
}) => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: 'assistant',
      content: "Hi, I'm INGRES Virtual Assistant. You can ask me about groundwater recharge, extraction, safe/critical zones, or historical data.\n\nTry asking: 'What is the groundwater status of Maharashtra in 2022?'"
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [chatSessions, setChatSessions] = useState({}); // Store all chat sessions by ID
  const [recentSearches, setRecentSearches] = useState([]); // Store chat session metadata
  const [currentSessionId, setCurrentSessionId] = useState('default');
  // Use the sidebar state from props if provided, otherwise use local state
  const [localSidebarOpen, setLocalSidebarOpen] = useState(true);
  const sidebarOpen = isSidebarOpen !== undefined ? isSidebarOpen : localSidebarOpen;
  const toggleSidebar = onToggleSidebar || (() => setLocalSidebarOpen(prev => !prev));
  const [isNewChat, setIsNewChat] = useState(true);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = {
      id: Date.now(),
      role: 'user',
      content: input,
      timestamp: new Date().toISOString()
    };

    // If this is a new chat, create a new session
    if (isNewChat) {
      const newSessionId = `session-${Date.now()}`;
      const newSession = {
        id: newSessionId,
        title: input,
        messages: [...messages, userMessage],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      setChatSessions(prev => ({
        ...prev,
        [newSessionId]: newSession
      }));
      
      setRecentSearches(prev => [
        { id: newSessionId, title: input, timestamp: newSession.createdAt },
        ...prev.filter(session => session.id !== newSessionId)
      ].slice(0, 10));
      
      setCurrentSessionId(newSessionId);
      setIsNewChat(false);
    } else {
      // Update existing session
      const updatedSession = {
        ...chatSessions[currentSessionId],
        messages: [...messages, userMessage],
        updatedAt: new Date().toISOString()
      };
      
      setChatSessions(prev => ({
        ...prev,
        [currentSessionId]: updatedSession
      }));
    }

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await queryGroundwater(input);
      
      // Handle the API response data structure
      let cleanData = null;
      
      // If we have the original data from the API, use that directly
      if (response.originalData) {
        cleanData = {
          parsed: response.originalData.parsed || null,
          results: response.originalData.results || null
        };
      }
      // Fallback to the processed data if original is not available
      else if (response.parsed || response.data) {
        cleanData = {
          parsed: response.parsed || null,
          results: Array.isArray(response.data) ? response.data : (response.data ? [response.data] : null)
        };
      }
      
      const assistantMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: response.answer || "Here's the information you requested:",
        data: cleanData
      };
      
      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Error:', error);
      const errorMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: 'Sorry, I encountered an error processing your request. Please try again.'
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(e);
    }
  };

  const handleSearchClick = (session) => {
    if (chatSessions[session.id]) {
      // Load the selected chat session
      const selectedSession = chatSessions[session.id];
      setMessages(selectedSession.messages);
      setCurrentSessionId(session.id);
      setIsNewChat(false);
      
      // Just update the current session ID without changing the order
      setCurrentSessionId(session.id);
    }
  };

  const handleNewChat = () => {
    // Only reset if we're not already in a new chat
    if (!isNewChat) {
      setMessages([
        {
          id: 1,
          role: 'assistant',
          content: "Hi, I'm INGRES Virtual Assistant. You can ask me about groundwater recharge, extraction, safe/critical zones, or historical data.\n\nTry asking: 'What is the groundwater status of Maharashtra in 2022?'"
        }
      ]);
      setInput('');
      setCurrentSessionId(`temp-${Date.now()}`);
      setIsNewChat(true);
    }
  };

  const handleClearRecent = () => {
    setRecentSearches([]);
  };

  return (
    <div className="w-full h-full bg-gray-50 flex">
      {(!isMobile || sidebarOpen) && (
        <InfoSection 
          recentSearches={recentSearches}
          onSearchClick={handleSearchClick}
          onNewChat={handleNewChat}
          onClearRecent={handleClearRecent}
          isSidebarOpen={sidebarOpen}
          onToggleSidebar={toggleSidebar}
          currentSessionId={currentSessionId}
        />
      )}
      
      <div className={`flex-1 flex flex-col h-screen max-w-full overflow-hidden transition-all duration-300 ${sidebarOpen && !isMobile ? 'ml-0' : ''}`}>
        <header className={`w-full ${isMobile ? 'h-14' : 'h-16'} bg-white border-b border-gray-200 flex-shrink-0`}>
          <div className="flex items-center justify-between h-full px-3 sm:px-4 md:px-6 w-full max-w-[100vw] mx-auto">
            <div className="flex items-center flex-1 min-w-0">
              <div className="flex-shrink-0">
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-8 h-8 p-0 mr-2 flex-shrink-0"
                  onClick={toggleSidebar}
                  aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
                >
                  {sidebarOpen ? (
                    <PanelLeftClose className="w-4 h-4" />
                  ) : (
                    <PanelLeftOpen className="w-4 h-4" />
                  )}
                </Button>
              </div>
              <div className="ml-1 sm:ml-3 overflow-hidden">
                <div className="font-inter font-normal text-gray-800 text-base sm:text-lg truncate">
                  {isMobile ? 'INGRES' : 'INGRES Virtual Assistant'}
                </div>
              </div>
            </div>
            <div className="flex gap-1 sm:gap-2">
              <Button 
                variant="ghost" 
                size="icon" 
                className="w-12 h-12 sm:w-14 sm:h-14 p-0 hover:bg-gray-100 rounded-full transition-all duration-200 hover:scale-105 active:scale-95"
                aria-label="Settings"
              >
                <img
                  className="w-6 h-6 sm:w-7 sm:h-7"
                  alt="Settings"
                  src="https://c.animaapp.com/mfdg19mjyz3AIn/img/button-7.svg"
                />
              </Button>
              <Button 
                variant="ghost" 
                size="icon" 
                className="w-12 h-12 sm:w-14 sm:h-14 p-0 hover:bg-gray-100 rounded-full transition-all duration-200 hover:scale-105 active:scale-95"
                aria-label="Help"
              >
                <img
                  className="w-6 h-6 sm:w-7 sm:h-7"
                  alt="Help"
                  src="https://c.animaapp.com/mfdg19mjyz3AIn/img/button-3.svg"
                />
              </Button>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-2 sm:p-4 md:p-6">
          <div className={`${isMobile ? 'px-1' : 'max-w-4xl mx-auto w-full'}`}>
            <div className="space-y-4">
              {messages.map((message) => (
                <Message
                  key={message.id}
                  role={message.role}
                  content={message.content}
                  data={message.data}
                />
              ))}
              {isLoading && (
                <div className="flex items-start gap-3 sm:gap-4 px-2 sm:px-0">
                  <Avatar className="w-8 h-8 flex-shrink-0">
                    <AvatarImage src="https://c.animaapp.com/mfdg19mjyz3AIn/img/overlay.svg" />
                    <AvatarFallback>AI</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 max-w-[calc(100%-3rem)] sm:max-w-[80%]">
                    <Card className="bg-slate-100 border-slate-200">
                      <CardContent className="p-3 sm:p-4">
                        <div className="flex items-center space-x-2">
                          <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '0ms' }}></div>
                          <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '150ms' }}></div>
                          <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '300ms' }}></div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} className="h-4 sm:h-6" />
            </div>
          </div>
        </main>

        <footer className="w-full pt-3 pb-2 sm:pt-3 sm:pb-2 px-4 border-t border-gray-200 bg-white safe-area-inset-bottom">
          <div className={`${isMobile ? 'w-full' : 'max-w-3xl mx-auto'}`}>
            <form onSubmit={handleSendMessage} className="w-full flex gap-2">
              <div className="relative flex-1">
                <Input
                  className="w-full pl-4 pr-4 py-3 sm:py-4 rounded-xl border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 text-sm sm:text-base shadow-sm"
                  placeholder="Ask about groundwater..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={isLoading}
                  style={{
                    WebkitAppearance: 'none',
                    WebkitBorderRadius: '0.75rem',
                  }}
                />
              </div>
              <Button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="h-10 w-10 p-0 rounded-xl bg-teal-500 hover:bg-teal-600 text-white flex items-center justify-center transition-colors flex-shrink-0"
                aria-label="Send message"
              >
                {isLoading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="w-4 h-4"
                  >
                    <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                  </svg>
                )}
              </Button>
            </form>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default GroundwaterStatusSection;

