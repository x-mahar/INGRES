//
// import React, { useState, useRef, useEffect } from "react";
// import { ChevronRight, MessageSquarePlus, History, X, PanelLeftClose, PanelLeftOpen } from "lucide-react";
//
// // API configuration
// const API_BASE_URL = 'http://127.0.0.1:8000';
//
// // Updated API function to use the new /query endpoint
// const queryGroundwater = async (query) => {
//   if (!query?.trim()) {
//     return {
//       answer: 'Please enter a valid query.',
//       data: null,
//       error: 'Empty query'
//     };
//   }
//
//   const url = `${API_BASE_URL}/query?user_query=${encodeURIComponent(query)}`;
//   console.log('Making request to:', url);
//
//   try {
//     const response = await fetch(url, {
//       method: 'GET',
//       headers: {
//         'Accept': 'application/json',
//         'Content-Type': 'application/json',
//       },
//       mode: 'cors',
//       credentials: 'same-origin'
//     });
//
//     console.log('Response status:', response.status);
//
//     if (!response.ok) {
//       const errorText = await response.text();
//       console.error('API Error:', errorText);
//       throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
//     }
//
//     const data = await response.json();
//     console.log('API Response:', data);
//
//     // Handle the API response format
//     // Check if data has results array and create a meaningful answer
//     let answer = 'No answer provided';
//
//     if (data.results && Array.isArray(data.results) && data.results.length > 0) {
//       // Format the results into a readable answer
//       const resultCount = data.results.length;
//       const firstResult = data.results[0];
//
//       if (firstResult) {
//         answer = `Found ${resultCount} result(s). `;
//
//         // Add specific information from the result
//         if (firstResult.state) answer += `State: ${firstResult.state}. `;
//         if (firstResult.year) answer += `Year: ${firstResult.year}. `;
//         if (firstResult.extraction_bcm) answer += `Extraction: ${firstResult.extraction_bcm} BCM. `;
//         if (firstResult.resource_bcm) answer += `Resource: ${firstResult.resource_bcm} BCM. `;
//         if (firstResult.stage_percent) answer += `Stage: ${firstResult.stage_percent}%.`;
//       }
//     } else if (data.answer) {
//       answer = data.answer;
//     } else if (data.parsed) {
//       answer = `Query processed successfully. ${JSON.stringify(data.parsed)}`;
//     }
//
//     return {
//       answer: answer,
//       source: data.source || 'database',
//       query: data.query || query,
//       data: {
//         parsed: data.parsed || null,
//         results: data.results || null
//       },
//       originalData: data
//     };
//
//   } catch (error) {
//     console.error('Error querying groundwater data:', error);
//     return {
//       answer: 'Sorry, there was an error processing your request. Please try again later.',
//       error: error.message,
//       data: null
//     };
//   }
// };
//
// // UI Components
// const Avatar = ({ children, className, src, alt, fallback }) => {
//   const [imgError, setImgError] = useState(false);
//
//   return (
//     <div className={`rounded-full overflow-hidden ${className}`}>
//       {src && !imgError ? (
//         <img
//           src={src}
//           alt={alt}
//           className="w-full h-full object-cover"
//           onError={() => setImgError(true)}
//         />
//       ) : (
//         <div className="w-full h-full flex items-center justify-center bg-gray-300 text-gray-600">
//           {fallback}
//         </div>
//       )}
//     </div>
//   );
// };
//
// const Button = ({ children, onClick, disabled, className, type = "button", variant = "default", size = "default", ...props }) => {
//   const baseClasses = "inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ring-offset-background";
//
//   const variants = {
//     default: "bg-primary text-primary-foreground hover:bg-primary/90",
//     ghost: "hover:bg-accent hover:text-accent-foreground",
//     outline: "border border-input hover:bg-accent hover:text-accent-foreground"
//   };
//
//   const sizes = {
//     default: "h-10 py-2 px-4",
//     sm: "h-9 px-3 rounded-md",
//     icon: "h-10 w-10"
//   };
//
//   return (
//     <button
//       type={type}
//       onClick={onClick}
//       disabled={disabled}
//       className={`${baseClasses} ${variants[variant]} ${sizes[size]} ${className}`}
//       {...props}
//     >
//       {children}
//     </button>
//   );
// };
//
// const Card = ({ children, className }) => (
//   <div className={`rounded-lg border bg-card text-card-foreground shadow-sm ${className}`}>
//     {children}
//   </div>
// );
//
// const CardContent = ({ children, className }) => (
//   <div className={`p-6 pt-0 ${className}`}>
//     {children}
//   </div>
// );
//
// const Input = ({ className, type = "text", ...props }) => (
//   <input
//     type={type}
//     className={`flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
//     {...props}
//   />
// );
//
// const ScrollArea = ({ children, className }) => (
//   <div className={`relative overflow-auto ${className}`}>
//     {children}
//   </div>
// );
//
// const Separator = ({ className }) => (
//   <div className={`shrink-0 bg-border h-[1px] w-full ${className}`} />
// );
//
// const Message = ({ role, content, data, source }) => {
//   // Debug log for message rendering
//   console.log('Message component received:', { role, content, data, source });
//
//   if (role === 'user') {
//     return (
//       <div className="flex items-start gap-2 sm:gap-4 justify-end mb-4">
//         <div className="max-w-[calc(100%-3rem)] sm:max-w-[80%]">
//           <Card className="bg-blue-50 border-blue-100">
//             <CardContent className="p-3 sm:p-4">
//               <div className="text-gray-800 text-sm sm:text-base">{content}</div>
//             </CardContent>
//           </Card>
//         </div>
//         <Avatar className="w-8 h-8 flex-shrink-0 bg-blue-100 text-blue-600 text-xs sm:text-sm" fallback="U" />
//       </div>
//     );
//   }
//
//   return (
//     <div className="flex items-start gap-2 sm:gap-4 mb-4">
//       <Avatar
//         className="w-8 h-8 flex-shrink-0"
//         src="https://c.animaapp.com/mfdg19mjyz3AIn/img/overlay.svg"
//         fallback="AI"
//       />
//       <div className="flex-1 max-w-[calc(100%-3rem)] sm:max-w-[80%]">
//         <Card className="bg-slate-100 border-slate-200">
//           <CardContent className="p-3 sm:p-4">
//             <div className="text-gray-800 whitespace-pre-wrap text-sm sm:text-base">
//               {console.log('Rendering content:', content)}
//               {content}
//               {source && (
//                 <div className="mt-3 pt-3 border-t border-gray-200">
//                   <span className="text-xs text-gray-500">
//                     Source: {source}
//                   </span>
//                 </div>
//               )}
//             </div>
//           </CardContent>
//         </Card>
//       </div>
//     </div>
//   );
// };
//
// const InfoSection = ({
//   recentSearches = [],
//   onSearchClick,
//   onNewChat,
//   onClearRecent,
//   isSidebarOpen = true,
//   onToggleSidebar,
//   currentSessionId
// }) => {
//   if (!isSidebarOpen) {
//     return null;
//   }
//
//   return (
//     <aside className="w-72 sm:w-80 h-full bg-slate-100 flex flex-col relative border-r border-gray-200">
//       <header className="flex items-center p-3 sm:p-4 gap-3 flex-shrink-0 border-b border-gray-200">
//         <img
//           className="w-8 h-8 sm:w-10 sm:h-10"
//           alt="INGRES Logo"
//           src="https://c.animaapp.com/mfdg19mjyz3AIn/img/overlay-1.svg"
//         />
//         <h1 className="font-inter font-normal text-gray-800 text-base sm:text-lg">
//           INGRES
//         </h1>
//       </header>
//
//       <div className="px-3 sm:px-4 py-2 flex-shrink-0">
//         <Button
//           className="w-full h-10 sm:h-11 bg-teal-500 hover:bg-teal-600 rounded-lg flex items-center justify-center sm:justify-start gap-2 sm:gap-3 px-3"
//           onClick={onNewChat}
//         >
//           <MessageSquarePlus className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
//           <span className="font-inter font-medium text-white text-xs sm:text-sm">
//             New Chat
//           </span>
//         </Button>
//       </div>
//
//       <ScrollArea className="flex-1 px-2 sm:px-4 py-2">
//         {recentSearches.length > 0 ? (
//           <div className="space-y-1">
//             {recentSearches.map((session) => (
//               <div
//                 key={session.id}
//                 className={`flex items-center justify-between cursor-pointer rounded p-2 transition-colors ${currentSessionId === session.id ? 'bg-gray-200' : 'hover:bg-gray-100'
//                   }`}
//                 onClick={() => onSearchClick(session)}
//               >
//                 <div className="flex-1 min-w-0">
//                   <div className="font-inter font-medium text-gray-800 text-sm leading-tight truncate">
//                     {session.title.length > 30
//                       ? `${session.title.charAt(0).toUpperCase() + session.title.slice(1).substring(0, 29)}...`
//                       : session.title.charAt(0).toUpperCase() + session.title.slice(1)}
//                   </div>
//                 </div>
//                 <ChevronRight className="w-4 h-4 text-gray-400 flex-shrink-0 ml-2" />
//               </div>
//             ))}
//           </div>
//         ) : (
//           <p className="text-sm text-gray-500 italic ml-2">Your search history will appear here</p>
//         )}
//       </ScrollArea>
//
//       <div className="flex-shrink-0">
//         <Separator className="border-gray-300" />
//         <div className="p-4">
//           <div className="flex items-center gap-3 cursor-pointer hover:bg-gray-200 rounded-lg p-3 transition-colors">
//             <Avatar
//               className="w-9 h-9"
//               src="https://c.animaapp.com/mfdg19mjyz3AIn/img/user-profile.png"
//               alt="Rajan"
//               fallback="R"
//             />
//             <div className="flex-1">
//               <div className="font-inter font-medium text-gray-800 text-sm">
//                 Rajan
//               </div>
//               <div className="font-inter font-normal text-gray-600 text-xs">
//                 Log out
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </aside>
//   );
// };
//
// export const GroundwaterStatusSection = ({
//   isMobile = false,
//   isSidebarOpen = true,
//   onToggleSidebar = () => { }
// }) => {
//   const [messages, setMessages] = useState([
//     {
//       id: 1,
//       role: 'assistant',
//       content: "Hi, I'm INGRES Virtual Assistant. You can ask me about groundwater information, definitions, or any related queries.\n\nTry asking: 'What is BCM?' or 'Tell me about groundwater extraction.'"
//     }
//   ]);
//   const [input, setInput] = useState('');
//   const [isLoading, setIsLoading] = useState(false);
//   const [chatSessions, setChatSessions] = useState({});
//   const [recentSearches, setRecentSearches] = useState([]);
//   const [currentSessionId, setCurrentSessionId] = useState('default');
//   const [localSidebarOpen, setLocalSidebarOpen] = useState(true);
//   const sidebarOpen = isSidebarOpen !== undefined ? isSidebarOpen : localSidebarOpen;
//   const toggleSidebar = onToggleSidebar || (() => setLocalSidebarOpen(prev => !prev));
//   const [isNewChat, setIsNewChat] = useState(true);
//   const messagesEndRef = useRef(null);
//
//   const scrollToBottom = () => {
//     messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
//   };
//
//   useEffect(() => {
//     scrollToBottom();
//   }, [messages]);
//
//   const handleSendMessage = async (e) => {
//     if (e) e.preventDefault();
//     if (!input.trim() || isLoading) return;
//
//     const userInputValue = input.trim(); // Store the input value before clearing
//
//     const userMessage = {
//       id: Date.now(),
//       role: 'user',
//       content: userInputValue,
//       timestamp: new Date().toISOString()
//     };
//
//     // Update messages state immediately with user message
//     setMessages(prev => [...prev, userMessage]);
//     setInput(''); // Clear input after storing the value
//     setIsLoading(true);
//
//     // Handle session management
//     if (isNewChat) {
//       const newSessionId = `session-${Date.now()}`;
//       setCurrentSessionId(newSessionId);
//       setIsNewChat(false);
//
//       // Add to recent searches
//       setRecentSearches(prev => [
//         { id: newSessionId, title: userInputValue, timestamp: new Date().toISOString() },
//         ...prev.filter(session => session.id !== newSessionId)
//       ].slice(0, 10));
//     }
//
//     try {
//       console.log('Sending query:', userInputValue); // Debug log
//       const response = await queryGroundwater(userInputValue);
//       console.log('Received response:', response); // Debug log
//
//       const assistantMessage = {
//         id: Date.now() + 1,
//         role: 'assistant',
//         content: response.answer || "I received your query but couldn't provide a proper response.",
//         source: response.source,
//         data: response.data
//       };
//
//       console.log('Assistant message to add:', assistantMessage); // Debug log
//
//       // Update messages state with assistant response
//       setMessages(prev => {
//         const newMessages = [...prev, assistantMessage];
//         console.log('New messages state:', newMessages); // Debug log
//
//         // Update session storage with the complete messages
//         const sessionData = {
//           id: currentSessionId,
//           title: userInputValue,
//           messages: newMessages,
//           createdAt: isNewChat ? new Date().toISOString() : (chatSessions[currentSessionId]?.createdAt || new Date().toISOString()),
//           updatedAt: new Date().toISOString()
//         };
//
//         setChatSessions(prevSessions => ({
//           ...prevSessions,
//           [currentSessionId]: sessionData
//         }));
//
//         return newMessages;
//       });
//
//     } catch (error) {
//       console.error('Error in handleSendMessage:', error);
//       const errorMessage = {
//         id: Date.now() + 1,
//         role: 'assistant',
//         content: 'Sorry, I encountered an error processing your request. Please try again.'
//       };
//       setMessages(prev => [...prev, errorMessage]);
//     } finally {
//       setIsLoading(false);
//     }
//   };
//
//   const handleKeyDown = (e) => {
//     if (e.key === 'Enter' && !e.shiftKey) {
//       e.preventDefault();
//       handleSendMessage(e);
//     }
//   };
//
//   const handleSearchClick = (session) => {
//     if (chatSessions[session.id]) {
//       const selectedSession = chatSessions[session.id];
//       setMessages(selectedSession.messages);
//       setCurrentSessionId(session.id);
//       setIsNewChat(false);
//     }
//   };
//
//   const handleNewChat = () => {
//     if (!isNewChat) {
//       setMessages([
//         {
//           id: 1,
//           role: 'assistant',
//           content: "Hi, I'm INGRES Virtual Assistant. You can ask me about groundwater information, definitions, or any related queries.\n\nTry asking: 'What is BCM?' or 'Tell me about groundwater extraction.'"
//         }
//       ]);
//       setInput('');
//       setCurrentSessionId(`temp-${Date.now()}`);
//       setIsNewChat(true);
//     }
//   };
//
//   const handleClearRecent = () => {
//     setRecentSearches([]);
//   };
//
//   return (
//     <div className="w-full h-full bg-gray-50 flex">
//       {(!isMobile || sidebarOpen) && (
//         <InfoSection
//           recentSearches={recentSearches}
//           onSearchClick={handleSearchClick}
//           onNewChat={handleNewChat}
//           onClearRecent={handleClearRecent}
//           isSidebarOpen={sidebarOpen}
//           onToggleSidebar={toggleSidebar}
//           currentSessionId={currentSessionId}
//         />
//       )}
//
//       <div className={`flex-1 flex flex-col h-screen max-w-full overflow-hidden transition-all duration-300 ${sidebarOpen && !isMobile ? 'ml-0' : ''}`}>
//         <header className={`w-full ${isMobile ? 'h-14' : 'h-16'} bg-white border-b border-gray-200 flex-shrink-0`}>
//           <div className="flex items-center justify-between h-full px-3 sm:px-4 md:px-6 w-full max-w-[100vw] mx-auto">
//             <div className="flex items-center flex-1 min-w-0">
//               <div className="flex-shrink-0">
//                 <Button
//                   variant="ghost"
//                   size="sm"
//                   className="w-8 h-8 p-0 mr-2 flex-shrink-0"
//                   onClick={toggleSidebar}
//                 >
//                   {sidebarOpen ? (
//                     <PanelLeftClose className="w-4 h-4" />
//                   ) : (
//                     <PanelLeftOpen className="w-4 h-4" />
//                   )}
//                 </Button>
//               </div>
//               <div className="ml-1 sm:ml-3 overflow-hidden">
//                 <div className="font-inter font-normal text-gray-800 text-base sm:text-lg truncate">
//                   {isMobile ? 'INGRES' : 'INGRES Virtual Assistant'}
//                 </div>
//               </div>
//             </div>
//             <div className="flex gap-1 sm:gap-2">
//               <Button
//                 variant="ghost"
//                 size="icon"
//                 className="w-12 h-12 sm:w-14 sm:h-14 p-0 hover:bg-gray-100 rounded-full transition-all duration-200 hover:scale-105 active:scale-95"
//               >
//                 <img
//                   className="w-6 h-6 sm:w-7 sm:h-7"
//                   alt="Settings"
//                   src="https://c.animaapp.com/mfdg19mjyz3AIn/img/button-7.svg"
//                 />
//               </Button>
//               <Button
//                 variant="ghost"
//                 size="icon"
//                 className="w-12 h-12 sm:w-14 sm:h-14 p-0 hover:bg-gray-100 rounded-full transition-all duration-200 hover:scale-105 active:scale-95"
//               >
//                 <img
//                   className="w-6 h-6 sm:w-7 sm:h-7"
//                   alt="Help"
//                   src="https://c.animaapp.com/mfdg19mjyz3AIn/img/button-3.svg"
//                 />
//               </Button>
//             </div>
//           </div>
//         </header>
//
//         <main className="flex-1 overflow-auto p-2 sm:p-4 md:p-6">
//           <div className={`${isMobile ? 'px-1' : 'max-w-4xl mx-auto w-full'}`}>
//             <div className="space-y-4">
//               {messages.map((message) => (
//                 <Message
//                   key={message.id}
//                   role={message.role}
//                   content={message.content}
//                   data={message.data}
//                   source={message.source}
//                 />
//               ))}
//               {isLoading && (
//                 <div className="flex items-start gap-3 sm:gap-4 px-2 sm:px-0">
//                   <Avatar className="w-8 h-8 flex-shrink-0" src="https://c.animaapp.com/mfdg19mjyz3AIn/img/overlay.svg" fallback="AI" />
//                   <div className="flex-1 max-w-[calc(100%-3rem)] sm:max-w-[80%]">
//                     <Card className="bg-slate-100 border-slate-200">
//                       <CardContent className="p-3 sm:p-4">
//                         <div className="flex items-center space-x-2">
//                           <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '0ms' }}></div>
//                           <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '150ms' }}></div>
//                           <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '300ms' }}></div>
//                         </div>
//                       </CardContent>
//                     </Card>
//                   </div>
//                 </div>
//               )}
//               <div ref={messagesEndRef} className="h-4 sm:h-6" />
//             </div>
//           </div>
//         </main>
//
//         <footer className="w-full pt-3 pb-2 sm:pt-3 sm:pb-2 px-4 border-t border-gray-200 bg-white">
//           <div className={`${isMobile ? 'w-full' : 'max-w-3xl mx-auto'}`}>
//             <div className="w-full flex gap-2">
//               <div className="relative flex-1">
//                 <Input
//                   className="w-full pl-4 pr-4 py-3 sm:py-4 rounded-xl border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 text-sm sm:text-base shadow-sm"
//                   placeholder="Ask about groundwater..."
//                   value={input}
//                   onChange={(e) => setInput(e.target.value)}
//                   onKeyDown={handleKeyDown}
//                   disabled={isLoading}
//                 />
//               </div>
//               <Button
//                 type="button"
//                 onClick={handleSendMessage}
//                 disabled={!input.trim() || isLoading}
//                 className="h-12 w-12 p-0 rounded-xl bg-teal-500 hover:bg-teal-600 text-white flex items-center justify-center transition-colors flex-shrink-0"
//               >
//                 {isLoading ? (
//                   <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
//                 ) : (
//                   <svg
//                     xmlns="http://www.w3.org/2000/svg"
//                     viewBox="0 0 24 24"
//                     fill="currentColor"
//                     className="w-4 h-4"
//                   >
//                     <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
//                   </svg>
//                 )}
//               </Button>
//             </div>
//           </div>
//         </footer>
//       </div>
//     </div>
//   );
// };
//
// export default GroundwaterStatusSection;
import React, { useState, useRef, useEffect } from "react";
import { ChevronRight, MessageSquarePlus, History, X, PanelLeftClose, PanelLeftOpen } from "lucide-react";

// API configuration
const API_BASE_URL = 'http://127.0.0.1:8000';

// Updated API function to use the new /query endpoint
const queryGroundwater = async (query) => {
  if (!query?.trim()) {
    return {
      answer: 'Please enter a valid query.',
      data: null,
      error: 'Empty query'
    };
  }

  const url = `${API_BASE_URL}/query?user_query=${encodeURIComponent(query)}`;
  console.log('Making request to:', url);

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      mode: 'cors',
      credentials: 'same-origin'
    });

    console.log('Response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('API Error:', errorText);
      throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
    }

    const data = await response.json();
    console.log('API Response:', data);

    // Handle the API response format
    // Create a more natural answer instead of just concatenating data
    let answer = 'No answer provided';

    if (data.results && Array.isArray(data.results) && data.results.length > 0) {
      const resultCount = data.results.length;
      const firstResult = data.results[0];

      if (firstResult) {
        if (firstResult.state && firstResult.year) {
          answer = `Here's the groundwater information for ${firstResult.state} in ${firstResult.year}:`;
        } else {
          answer = `Found ${resultCount} groundwater record${resultCount > 1 ? 's' : ''}:`;
        }
      }
    } else if (data.answer) {
      answer = data.answer;
    } else if (data.parsed) {
      answer = `Query processed successfully.`;
    }

    return {
      answer: answer,
      source: data.source || 'database',
      query: data.query || query,
      data: {
        parsed: data.parsed || null,
        results: data.results || null
      },
      originalData: data
    };

  } catch (error) {
    console.error('Error querying groundwater data:', error);
    return {
      answer: 'Sorry, there was an error processing your request. Please try again later.',
      error: error.message,
      data: null
    };
  }
};

// UI Components
const Avatar = ({ children, className, src, alt, fallback }) => {
  const [imgError, setImgError] = useState(false);

  return (
    <div className={`rounded-full overflow-hidden ${className}`}>
      {src && !imgError ? (
        <img
          src={src}
          alt={alt}
          className="w-full h-full object-cover"
          onError={() => setImgError(true)}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-gray-300 text-gray-600">
          {fallback}
        </div>
      )}
    </div>
  );
};

const Button = ({ children, onClick, disabled, className, type = "button", variant = "default", size = "default", ...props }) => {
  const baseClasses = "inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ring-offset-background";

  const variants = {
    default: "bg-primary text-primary-foreground hover:bg-primary/90",
    ghost: "hover:bg-accent hover:text-accent-foreground",
    outline: "border border-input hover:bg-accent hover:text-accent-foreground"
  };

  const sizes = {
    default: "h-10 py-2 px-4",
    sm: "h-9 px-3 rounded-md",
    icon: "h-10 w-10"
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseClasses} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

const Card = ({ children, className }) => (
  <div className={`rounded-lg border bg-card text-card-foreground shadow-sm ${className}`}>
    {children}
  </div>
);

const CardContent = ({ children, className }) => (
  <div className={`p-6 pt-0 ${className}`}>
    {children}
  </div>
);

const Input = ({ className, type = "text", ...props }) => (
  <input
    type={type}
    className={`flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    {...props}
  />
);

const ScrollArea = ({ children, className }) => (
  <div className={`relative overflow-auto ${className}`}>
    {children}
  </div>
);

const Separator = ({ className }) => (
  <div className={`shrink-0 bg-border h-[1px] w-full ${className}`} />
);

const Message = ({ role, content, data, source }) => {
  // Debug log for message rendering
  console.log('Message component received:', { role, content, data, source });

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
        <Avatar className="w-8 h-8 flex-shrink-0 bg-blue-100 text-blue-600 text-xs sm:text-sm" fallback="U" />
      </div>
    );
  }

  // Render data content if available
  const renderDataContent = () => {
    if (!data || (!data.results && !data.parsed)) return null;

    return (
      <div className="mt-6 space-y-4">
        {/* Display results in beautiful card format */}
        {data.results && data.results.length > 0 && (
          <div className="space-y-4">
            {data.results.map((result, index) => (
              <div key={index} className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {result.state && (
                    <div className="bg-blue-50 rounded-lg p-4">
                      <div className="text-xs font-medium text-blue-600 uppercase tracking-wide mb-1">State</div>
                      <div className="text-lg font-semibold text-blue-900">{result.state}</div>
                    </div>
                  )}
                  {result.year && (
                    <div className="bg-green-50 rounded-lg p-4">
                      <div className="text-xs font-medium text-green-600 uppercase tracking-wide mb-1">Year</div>
                      <div className="text-lg font-semibold text-green-900">{result.year}</div>
                    </div>
                  )}
                  {result.extraction_bcm && (
                    <div className="bg-orange-50 rounded-lg p-4">
                      <div className="text-xs font-medium text-orange-600 uppercase tracking-wide mb-1">Extraction</div>
                      <div className="text-lg font-semibold text-orange-900">{result.extraction_bcm} BCM</div>
                    </div>
                  )}
                  {result.resource_bcm && (
                    <div className="bg-teal-50 rounded-lg p-4">
                      <div className="text-xs font-medium text-teal-600 uppercase tracking-wide mb-1">Resource</div>
                      <div className="text-lg font-semibold text-teal-900">{result.resource_bcm} BCM</div>
                    </div>
                  )}
                  {result.stage_percent && (
                    <div className={`rounded-lg p-4 ${
                      parseFloat(result.stage_percent) > 100
                        ? 'bg-red-50'
                        : parseFloat(result.stage_percent) > 70
                        ? 'bg-yellow-50'
                        : 'bg-emerald-50'
                    }`}>
                      <div className={`text-xs font-medium uppercase tracking-wide mb-1 ${
                        parseFloat(result.stage_percent) > 100
                          ? 'text-red-600'
                          : parseFloat(result.stage_percent) > 70
                          ? 'text-yellow-600'
                          : 'text-emerald-600'
                      }`}>Stage of Development</div>
                      <div className={`text-lg font-semibold ${
                        parseFloat(result.stage_percent) > 100
                          ? 'text-red-900'
                          : parseFloat(result.stage_percent) > 70
                          ? 'text-yellow-900'
                          : 'text-emerald-900'
                      }`}>{result.stage_percent}%</div>
                      <div className={`text-xs mt-1 ${
                        parseFloat(result.stage_percent) > 100
                          ? 'text-red-700'
                          : parseFloat(result.stage_percent) > 70
                          ? 'text-yellow-700'
                          : 'text-emerald-700'
                      }`}>
                        {parseFloat(result.stage_percent) > 100
                          ? 'Critical - Over-exploited'
                          : parseFloat(result.stage_percent) > 70
                          ? 'Semi-critical'
                          : 'Safe'}
                      </div>
                    </div>
                  )}
                </div>

                {/* Additional fields if they exist */}
                {Object.keys(result).filter(key => !['state', 'year', 'extraction_bcm', 'resource_bcm', 'stage_percent'].includes(key)).length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {Object.entries(result)
                        .filter(([key]) => !['state', 'year', 'extraction_bcm', 'resource_bcm', 'stage_percent'].includes(key))
                        .map(([key, value]) => (
                          <div key={key} className="bg-gray-50 rounded-lg p-3">
                            <div className="text-xs font-medium text-gray-600 uppercase tracking-wide mb-1">
                              {key.replace(/_/g, ' ')}
                            </div>
                            <div className="text-sm font-semibold text-gray-900">{String(value)}</div>
                          </div>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Display parsed query information if available */}
        {data.parsed && Object.keys(data.parsed).length > 0 && (
          <div className="bg-indigo-50 rounded-xl border border-indigo-200 p-5">
            <h4 className="font-semibold mb-3 text-indigo-900 flex items-center">
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              Query Details
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {Object.entries(data.parsed).map(([key, value]) => (
                <div key={key} className="bg-white rounded-lg p-3 shadow-sm">
                  <div className="text-xs font-medium text-indigo-600 uppercase tracking-wide mb-1">
                    {key.replace(/_/g, ' ')}
                  </div>
                  <div className="text-sm font-semibold text-gray-900">{String(value)}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex items-start gap-3 sm:gap-4 mb-6">
      <Avatar
        className="w-8 h-8 flex-shrink-0 mt-1"
        src="https://c.animaapp.com/mfdg19mjyz3AIn/img/overlay.svg"
        fallback="AI"
      />
      <div className="flex-1 max-w-[calc(100%-3rem)] sm:max-w-[85%]">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-4 sm:p-6">
            <div className="text-gray-800 text-sm sm:text-base leading-relaxed">
              {console.log('Rendering content:', content)}
              {content}
            </div>
            {renderDataContent()}
          </div>
          {source && (
            <div className="px-4 sm:px-6 py-3 bg-gray-50 border-t border-gray-100">
              <div className="flex items-center text-xs text-gray-500">
                <svg className="w-3 h-3 mr-1.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
                Source: {source}
              </div>
            </div>
          )}
        </div>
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
    return null;
  }

  return (
    <aside className="w-72 sm:w-80 h-full bg-slate-100 flex flex-col relative border-r border-gray-200">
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

      <div className="px-3 sm:px-4 py-2 flex-shrink-0">
        <Button
          className="w-full h-10 sm:h-11 bg-teal-500 hover:bg-teal-600 rounded-lg flex items-center justify-center sm:justify-start gap-2 sm:gap-3 px-3"
          onClick={onNewChat}
        >
          <MessageSquarePlus className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
          <span className="font-inter font-medium text-white text-xs sm:text-sm">
            New Chat
          </span>
        </Button>
      </div>

      <ScrollArea className="flex-1 px-2 sm:px-4 py-2">
        {recentSearches.length > 0 ? (
          <div className="space-y-1">
            {recentSearches.map((session) => (
              <div
                key={session.id}
                className={`flex items-center justify-between cursor-pointer rounded p-2 transition-colors ${currentSessionId === session.id ? 'bg-gray-200' : 'hover:bg-gray-100'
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
                <ChevronRight className="w-4 h-4 text-gray-400 flex-shrink-0 ml-2" />
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500 italic ml-2">Your search history will appear here</p>
        )}
      </ScrollArea>

      <div className="flex-shrink-0">
        <Separator className="border-gray-300" />
        <div className="p-4">
          <div className="flex items-center gap-3 cursor-pointer hover:bg-gray-200 rounded-lg p-3 transition-colors">
            <Avatar
              className="w-9 h-9"
              src="https://c.animaapp.com/mfdg19mjyz3AIn/img/user-profile.png"
              alt="Rajan"
              fallback="R"
            />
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
  onToggleSidebar = () => { }
}) => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: 'assistant',
      content: "Hi, I'm INGRES Virtual Assistant. You can ask me about groundwater information, definitions, or any related queries.\n\nTry asking: 'What is BCM?' or 'Tell me about groundwater extraction.'"
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [chatSessions, setChatSessions] = useState({});
  const [recentSearches, setRecentSearches] = useState([]);
  const [currentSessionId, setCurrentSessionId] = useState('default');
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
    if (e) e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userInputValue = input.trim(); // Store the input value before clearing

    const userMessage = {
      id: Date.now(),
      role: 'user',
      content: userInputValue,
      timestamp: new Date().toISOString()
    };

    // Update messages state immediately with user message
    setMessages(prev => [...prev, userMessage]);
    setInput(''); // Clear input after storing the value
    setIsLoading(true);

    // Handle session management
    if (isNewChat) {
      const newSessionId = `session-${Date.now()}`;
      setCurrentSessionId(newSessionId);
      setIsNewChat(false);

      // Add to recent searches
      setRecentSearches(prev => [
        { id: newSessionId, title: userInputValue, timestamp: new Date().toISOString() },
        ...prev.filter(session => session.id !== newSessionId)
      ].slice(0, 10));
    }

    try {
      console.log('Sending query:', userInputValue); // Debug log
      const response = await queryGroundwater(userInputValue);
      console.log('Received response:', response); // Debug log

      const assistantMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: response.answer || "I received your query but couldn't provide a proper response.",
        source: response.source,
        data: response.data
      };

      console.log('Assistant message to add:', assistantMessage); // Debug log

      // Update messages state with assistant response
      setMessages(prev => {
        const newMessages = [...prev, assistantMessage];
        console.log('New messages state:', newMessages); // Debug log

        // Update session storage with the complete messages
        const sessionData = {
          id: currentSessionId,
          title: userInputValue,
          messages: newMessages,
          createdAt: isNewChat ? new Date().toISOString() : (chatSessions[currentSessionId]?.createdAt || new Date().toISOString()),
          updatedAt: new Date().toISOString()
        };

        setChatSessions(prevSessions => ({
          ...prevSessions,
          [currentSessionId]: sessionData
        }));

        return newMessages;
      });

    } catch (error) {
      console.error('Error in handleSendMessage:', error);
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
      const selectedSession = chatSessions[session.id];
      setMessages(selectedSession.messages);
      setCurrentSessionId(session.id);
      setIsNewChat(false);
    }
  };

  const handleNewChat = () => {
    if (!isNewChat) {
      setMessages([
        {
          id: 1,
          role: 'assistant',
          content: "Hi, I'm INGRES Virtual Assistant. You can ask me about groundwater information, definitions, or any related queries.\n\nTry asking: 'What is BCM?' or 'Tell me about groundwater extraction.'"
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
                  source={message.source}
                />
              ))}
              {isLoading && (
                <div className="flex items-start gap-3 sm:gap-4 px-2 sm:px-0">
                  <Avatar className="w-8 h-8 flex-shrink-0" src="https://c.animaapp.com/mfdg19mjyz3AIn/img/overlay.svg" fallback="AI" />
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

        <footer className="w-full pt-3 pb-2 sm:pt-3 sm:pb-2 px-4 border-t border-gray-200 bg-white">
          <div className={`${isMobile ? 'w-full' : 'max-w-3xl mx-auto'}`}>
            <div className="w-full flex gap-2">
              <div className="relative flex-1">
                <Input
                  className="w-full pl-4 pr-4 py-3 sm:py-4 rounded-xl border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 text-sm sm:text-base shadow-sm"
                  placeholder="Ask about groundwater..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={isLoading}
                />
              </div>
              <Button
                type="button"
                onClick={handleSendMessage}
                disabled={!input.trim() || isLoading}
                className="h-12 w-12 p-0 rounded-xl bg-teal-500 hover:bg-teal-600 text-white flex items-center justify-center transition-colors flex-shrink-0"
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
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default GroundwaterStatusSection;
