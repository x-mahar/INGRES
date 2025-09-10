
// import React, { useState, useRef, useEffect } from "react";
// import {
//   Avatar,
//   AvatarFallback,
//   AvatarImage,
// } from "../../../../components/ui/avatar";
// import { Button } from "../../../../components/ui/button";
// import { Card, CardContent } from "../../../../components/ui/card";
// import { Input } from "../../../../components/ui/input";
// import { ScrollArea } from "../../../../components/ui/scroll-area";
// import { Separator } from "../../../../components/ui/separator";
// import { ChevronRightIcon, MessageSquarePlusIcon, History, X, ChevronLeftIcon, PanelLeftClose, PanelLeftOpen } from "lucide-react";
// import { queryGroundwater } from "../../../../services/api";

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
//         <div className="mt-4 p-3 bg-gray-50 rounded-md">
//           <div className="text-sm">{data}</div>
//         </div>
//       );
//     }
    
//     // If data is an object, display its values in a clean format
//     return (
//       <div className="mt-4 p-3 bg-gray-50 rounded-md">
//         {Object.entries(data).map(([key, value]) => (
//           <div key={key} className="mb-2">
//             <span className="font-semibold capitalize">{key.replace(/_/g, ' ')}:</span>{' '}
//             <span>{typeof value === 'object' ? JSON.stringify(value) : value}</span>
//           </div>
//         ))}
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
//         <Card className="bg-white">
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

// const InfoSection = ({ 
//   recentSearches = [], 
//   onSearchClick, 
//   onNewChat, 
//   onClearRecent,
//   isSidebarOpen = true,
//   onToggleSidebar 
// }) => {
//   if (!isSidebarOpen) {
//     return (
//       <Button
//         variant="ghost"
//         size="sm"
//         className="absolute top-1/2 left-0 w-6 h-12 p-0 hover:bg-gray-200 transition-colors transform -translate-y-1/2 z-10 bg-slate-100"
//         onClick={onToggleSidebar}
//       >
//         {/* <PanelLeftOpen className="w-4 h-4" /> */}
//       </Button>
//     );
//   }

//   return (
//     <aside className="w-80 h-full bg-slate-100 flex flex-col relative">
//       {/* Header - Fixed */}
//       <header className="flex items-center p-4 gap-4 flex-shrink-0">
//         <img
//           className="w-10 h-10"
//           alt="INGRES Logo"
//           src="https://c.animaapp.com/mfdg19mjyz3AIn/img/overlay-1.svg"
//         />
//         <h1 className="font-inter font-normal text-gray-800 text-lg">
//           INGRES
//         </h1>
        
//         {/* Close sidebar button */}
//         <Button
//           variant="ghost"
//           size="sm"
//           className="ml-auto w-6 h-6 p-0 hover:bg-gray-200"
//           onClick={onToggleSidebar}
//         >
//           <PanelLeftClose className="w-4 h-4" />
//         </Button>
//       </header>

//       {/* New Chat Button - Fixed */}
//       <div className="px-4 mb-4 flex-shrink-0">
//         <Button 
//           className="w-full h-11 bg-teal-500 hover:bg-teal-600 rounded-lg flex items-center justify-start gap-3 px-3"
//           onClick={onNewChat}
//         >
//           <MessageSquarePlusIcon className="w-5 h-6 text-white" />
//           <span className="font-inter font-medium text-white text-sm">
//             New Chat
//           </span>
//         </Button>
//       </div>

//       {/* Recent Searches Section */}
//       {/* {recentSearches.length > 0 && (
//         <div className="px-4 mb-4 flex-shrink-0">
//           <div className="flex items-center justify-between mb-3">
//             <h3 className="font-inter font-medium text-gray-700 text-sm flex items-center gap-2">
//               <History className="w-4 h-4 text-teal-500" />
//               Recent Searches
//             </h3>
//             <Button
//               variant="ghost"
//               size="sm"
//               className="h-6 w-6 p-0 text-gray-500 hover:text-gray-700"
//               onClick={onClearRecent}
//               title="Clear all recent searches"
//             >
//               <X className="w-3 h-3" />
//             </Button>
//           </div>
//           <div className="space-y-2">
//             {recentSearches.slice(0, 5).map((search, index) => (
//               <Button
//                 key={index}
//                 variant="outline"
//                 className="w-full justify-start text-left h-10 px-3 py-2 text-sm font-normal text-gray-700 hover:bg-teal-50 hover:text-teal-700 hover:border-teal-200"
//                 onClick={() => onSearchClick(search)}
//               >
//                 <span className="truncate">🔍 {search}</span>
//               </Button>
//             ))}
//           </div>
//         </div>
//       )} */}

//       <Separator className="border-gray-300 mx-4" />

//       {/* Scrollable Chat History */}
//       <ScrollArea className="flex-1 px-4 mt-4">
//         <h3 className="font-inter font-medium text-gray-700 text-sm mb-3 ml-2">
//           Chat History
//         </h3>
        
//         {recentSearches.length > 0 ? (
//           <div className="space-y-2">
//             <div className="space-y-1">
//               <div className="font-inter font-medium text-gray-500 text-xs ml-2">
//                 Today
//               </div>
//               {recentSearches.slice(0, 2).map((search, index) => (
//                 <div 
//                   key={index}
//                   className="flex items-center justify-between cursor-pointer hover:bg-gray-200 rounded p-2 transition-colors"
//                   onClick={() => onSearchClick(search)}
//                 >
//                   <div className="flex-1">
//                     <div className="font-inter font-normal text-gray-700 text-sm truncate">
//                       {search}
//                     </div>
//                   </div>
//                   <ChevronRightIcon className="w-4 h-4 text-gray-400" />
//                 </div>
//               ))}
//             </div>
            
//             {recentSearches.length > 2 && (
//               <div className="space-y-1">
//                 <div className="font-inter font-medium text-gray-500 text-xs ml-2">
//                   Earlier
//                 </div>
//                 {recentSearches.slice(2).map((search, index) => (
//                   <div 
//                     key={index}
//                     className="flex items-center justify-between cursor-pointer hover:bg-gray-200 rounded p-2 transition-colors"
//                     onClick={() => onSearchClick(search)}
//                   >
//                     <div className="flex-1">
//                       <div className="font-inter font-normal text-gray-700 text-sm truncate">
//                         {search}
//                       </div>
//                     </div>
//                     <ChevronRightIcon className="w-4 h-4 text-gray-400" />
//                   </div>
//                 ))}
//               </div>
//             )}
//           </div>
//         ) : (
//           <p className="text-sm text-gray-500 italic ml-2">Your search history will appear here</p>
//         )}
//       </ScrollArea>

//       {/* Fixed User Profile Section at bottom */}
//       <div className="mt-auto flex-shrink-0">
//         <Separator className="border-gray-300" />
//         <div className="p-4">
//           <div className="flex items-center gap-3 cursor-pointer hover:bg-gray-200 rounded-lg p-3 transition-colors">
//             <Avatar className="w-9 h-9">
//               <AvatarImage
//                 src="https://c.animaapp.com/mfdg19mjyz3AIn/img/user-profile.png"
//                 alt="Rajan"
//                 className="object-cover"
//               />
//               <AvatarFallback className="bg-gray-300 text-gray-600">
//                 R
//               </AvatarFallback>
//             </Avatar>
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

// export const GroundwaterStatusSection = () => {
//   const [messages, setMessages] = useState([
//     {
//       id: 1,
//       role: 'assistant',
//       content: "Hi, I'm INGRES Virtual Assistant. You can ask me about groundwater recharge, extraction, safe/critical zones, or historical data.\n\nTry asking: 'What is the groundwater status of Maharashtra in 2022?'"
//     }
//   ]);
//   const [input, setInput] = useState('');
//   const [isLoading, setIsLoading] = useState(false);
//   const [recentSearches, setRecentSearches] = useState([]);
//   const [isSidebarOpen, setIsSidebarOpen] = useState(true);
//   const messagesEndRef = useRef(null);

//   const scrollToBottom = () => {
//     messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
//   };

//   useEffect(() => {
//     scrollToBottom();
//   }, [messages]);

//   const handleSendMessage = async (e) => {
//     e.preventDefault();
//     if (!input.trim() || isLoading) return;

//     const userMessage = {
//       id: Date.now(),
//       role: 'user',
//       content: input
//     };

//     setMessages(prev => [...prev, userMessage]);
    
//     // Add to recent searches (remove duplicates and limit to 10)
//     setRecentSearches(prev => {
//       const filtered = prev.filter(search => search !== input);
//       return [input, ...filtered].slice(0, 10);
//     });
    
//     setInput('');
//     setIsLoading(true);

//     try {
//       const response = await queryGroundwater(input);
      
//       // Clean up the response data to remove quotes and brackets
//       let cleanData = null;
//       if (response.parsed || response.data) {
//         cleanData = response.parsed || response.data;
        
//         // Convert object to a clean format
//         if (typeof cleanData === 'object') {
//           // If it's an array of results, keep it as is for table display
//           if (Array.isArray(cleanData)) {
//             cleanData = { results: cleanData };
//           }
//           // Otherwise, convert to a simple key-value format
//           else {
//             const simpleData = {};
//             Object.entries(cleanData).forEach(([key, value]) => {
//               if (value !== null && value !== undefined && value !== '') {
//                 simpleData[key] = value;
//               }
//             });
//             cleanData = simpleData;
//           }
//         }
//       }
      
//       const assistantMessage = {
//         id: Date.now() + 1,
//         role: 'assistant',
//         content: response.answer || "Here's the information you requested:",
//         data: cleanData
//       };
      
//       setMessages(prev => [...prev, assistantMessage]);
//     } catch (error) {
//       console.error('Error:', error);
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

//   const handleKeyDown = (e) => {
//     if (e.key === 'Enter' && !e.shiftKey) {
//       e.preventDefault();
//       handleSendMessage(e);
//     }
//   };

//   const handleSearchClick = (searchText) => {
//     setInput(searchText);
//     // Optionally focus on the input field
//     setTimeout(() => {
//       document.querySelector('input')?.focus();
//     }, 100);
//   };

//   const handleNewChat = () => {
//     setMessages([
//       {
//         id: 1,
//         role: 'assistant',
//         content: "Hi, I'm INGRES Virtual Assistant. You can ask me about groundwater recharge, extraction, safe/critical zones, or historical data.\n\nTry asking: 'What is the groundwater status of Maharashtra in 2022?'"
//       }
//     ]);
//     setInput('');
//   };

//   const handleClearRecent = () => {
//     setRecentSearches([]);
//   };

//   const toggleSidebar = () => {
//     setIsSidebarOpen(!isSidebarOpen);
//   };

//   return (
//     <div className="w-full h-full bg-gray-50 flex">
//       <InfoSection
//         recentSearches={recentSearches}
//         onSearchClick={handleSearchClick}
//         onNewChat={handleNewChat}
//         onClearRecent={handleClearRecent}
//         isSidebarOpen={isSidebarOpen}
//         onToggleSidebar={toggleSidebar}
//       />
      
//       <div className="flex-1 flex flex-col">
//         <header className="w-full h-16 bg-white border-b border-gray-200 flex-shrink-0">
//           <div className="flex items-center justify-between h-full px-6">
//             {!isSidebarOpen && (
//               <Button
//                 variant="ghost"
//                 size="sm"
//                 className="w-8 h-8 p-0 mr-2"
//                 onClick={toggleSidebar}
//               >
//                 <PanelLeftOpen className="w-4 h-4" />
//               </Button>
//             )}
//             <div className="font-inter font-normal text-gray-800 text-lg flex items-center gap-2">
//               INGRES Virtual Assistant
//             </div>
//             <div className="flex gap-2">
//               <Button variant="ghost" size="icon" className="w-10 h-10 p-0">
//                 <img
//                   className="w-5 h-5"
//                   alt="Settings"
//                   src="https://c.animaapp.com/mfdg19mjyz3AIn/img/button-7.svg"
//                 />
//               </Button>
//               <Button variant="ghost" size="icon" className="w-10 h-10 p-0">
//                 <img
//                   className="w-5 h-5"
//                   alt="Help"
//                   src="https://c.animaapp.com/mfdg19mjyz3AIn/img/button-3.svg"
//                 />
//               </Button>
//             </div>
//           </div>
//         </header>

//         <main className="flex-1 overflow-auto px-6 py-4">
//           <div className="max-w-4xl mx-auto">
//             {messages.map((message) => (
//               <Message
//                 key={message.id}
//                 role={message.role}
//                 content={message.content}
//                 data={message.data}
//               />
//             ))}
//             {isLoading && (
//               <div className="flex items-start gap-4 mb-4">
//                 <Avatar className="w-8 h-8 flex-shrink-0">
//                   <AvatarImage src="https://c.animaapp.com/mfdg19mjyz3AIn/img/overlay.svg" />
//                   <AvatarFallback>AI</AvatarFallback>
//                 </Avatar>
//                 <div className="flex space-x-1 items-center">
//                   <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
//                   <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
//                   <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
//                 </div>
//               </div>
//             )}
//             <div ref={messagesEndRef} />
//           </div>
//         </main>

//         <footer className="w-full p-4 border-t border-gray-200 bg-white">
//           <div className="max-w-4xl mx-auto">
//             <form onSubmit={handleSendMessage} className="relative">
//               <Input
//                 className="w-full pl-4 pr-12 py-4 rounded-lg border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
//                 placeholder="Ask about groundwater data (e.g., 'Show me Andhra Pradesh status in 2022')..."
//                 value={input}
//                 onChange={(e) => setInput(e.target.value)}
//                 onKeyDown={handleKeyDown}
//                 disabled={isLoading}
//               />
//               <Button
//                 type="submit"
//                 className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 p-0"
//                 variant="ghost"
//                 size="icon"
//                 disabled={!input.trim() || isLoading}
//               >
//                 <img
//                   className="w-5 h-5"
//                   alt="Send"
//                   src="https://c.animaapp.com/mfdg19mjyz3AIn/img/button-4.svg"
//                 />
//               </Button>
//             </form>
//             <p className="text-xs text-gray-500 mt-2 text-center">
//               <span className="w-3 h-3 bg-yellow-100 rounded-full inline-flex items-center justify-center mr-1">⚠</span>
//               INGRES Virtual Assistant can make mistakes. Consider checking important information.
//             </p>
//           </div>
//         </footer>
//       </div>
//     </div>
//   );
// };

// export default GroundwaterStatusSection;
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

const Message = ({ role, content, data }) => {
  if (role === 'user') {
    return (
      <div className="flex items-start gap-4 justify-end mb-4">
        <Card className="max-w-[80%] bg-blue-50 border-blue-100">
          <CardContent className="p-4">
            <div className="text-gray-800">{content}</div>
          </CardContent>
        </Card>
        <Avatar className="w-8 h-8 flex-shrink-0">
          <AvatarFallback className="bg-blue-100 text-blue-600">U</AvatarFallback>
        </Avatar>
      </div>
    );
  }

  const renderDataContent = () => {
    if (!data) return null;
    
    // If data is a string, display it directly
    if (typeof data === 'string') {
      return (
        <div className="mt-4 p-3 bg-gray-50 rounded-md">
          <div className="text-sm">{data}</div>
        </div>
      );
    }
    
    // If data is an object, display its values in a clean format
    return (
      <div className="mt-4 p-3 bg-gray-50 rounded-md">
        {Object.entries(data).map(([key, value]) => (
          <div key={key} className="mb-2">
            <span className="font-semibold capitalize">{key.replace(/_/g, ' ')}:</span>{' '}
            <span>{typeof value === 'object' ? JSON.stringify(value) : value}</span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="flex items-start gap-4 mb-4">
      <Avatar className="w-8 h-8 flex-shrink-0">
        <AvatarImage src="https://c.animaapp.com/mfdg19mjyz3AIn/img/overlay.svg" />
        <AvatarFallback>AI</AvatarFallback>
      </Avatar>
      <div className="flex-1 max-w-[80%]">
        <Card className="bg-slate-100 border-slate-200">
          <CardContent className="p-4">
            <div className="text-gray-800 whitespace-pre-wrap">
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
  onToggleSidebar 
}) => {
  if (!isSidebarOpen) {
    return (
      <Button
        variant="ghost"
        size="sm"
        className="absolute top-1/2 left-0 w-6 h-12 p-0 hover:bg-gray-200 transition-colors transform -translate-y-1/2 z-10 bg-slate-100"
        onClick={onToggleSidebar}
      >
        {/* <PanelLeftOpen className="w-4 h-4" /> */}
      </Button>
    );
  }

  return (
    <aside className="w-80 h-full bg-slate-100 flex flex-col relative">
      {/* Header - Fixed */}
      <header className="flex items-center p-4 gap-4 flex-shrink-0">
        <img
          className="w-10 h-10"
          alt="INGRES Logo"
          src="https://c.animaapp.com/mfdg19mjyz3AIn/img/overlay-1.svg"
        />
        <h1 className="font-inter font-normal text-gray-800 text-lg">
          INGRES
        </h1>
        
        {/* Close sidebar button */}
        <Button
          variant="ghost"
          size="sm"
          className="ml-auto w-6 h-6 p-0 hover:bg-gray-200"
          onClick={onToggleSidebar}
        >
          <PanelLeftClose className="w-4 h-4" />
        </Button>
      </header>

      {/* New Chat Button - Fixed */}
      <div className="px-4 mb-4 flex-shrink-0">
        <Button 
          className="w-full h-11 bg-teal-500 hover:bg-teal-600 rounded-lg flex items-center justify-start gap-3 px-3"
          onClick={onNewChat}
        >
          <MessageSquarePlusIcon className="w-5 h-6 text-white" />
          <span className="font-inter font-medium text-white text-sm">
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
                className="w-full justify-start text-left h-10 px-3 py-2 text-sm font-normal text-gray-700 hover:bg-teal-50 hover:text-teal-700 hover:border-teal-200"
                onClick={() => onSearchClick(search)}
              >
                <span className="truncate">🔍 {search}</span>
              </Button>
            ))}
          </div>
        </div>
      )} */}

      <Separator className="border-gray-300 mx-4" />

      {/* Scrollable Chat History */}
      <ScrollArea className="flex-1 px-4 mt-4">
        <h3 className="font-inter font-medium text-gray-700 text-sm mb-3 ml-2">
          Chat History
        </h3>
        
        {recentSearches.length > 0 ? (
          <div className="space-y-2">
            <div className="space-y-1">
              <div className="font-inter font-medium text-gray-500 text-xs ml-2">
                Today
              </div>
              {recentSearches.slice(0, 2).map((search, index) => (
                <div 
                  key={index}
                  className="flex items-center justify-between cursor-pointer hover:bg-gray-200 rounded p-2 transition-colors"
                  onClick={() => onSearchClick(search)}
                >
                  <div className="flex-1">
                    <div className="font-inter font-normal text-gray-700 text-sm truncate">
                      {search}
                    </div>
                  </div>
                  <ChevronRightIcon className="w-4 h-4 text-gray-400" />
                </div>
              ))}
            </div>
            
            {recentSearches.length > 2 && (
              <div className="space-y-1">
                <div className="font-inter font-medium text-gray-500 text-xs ml-2">
                  Earlier
                </div>
                {recentSearches.slice(2).map((search, index) => (
                  <div 
                    key={index}
                    className="flex items-center justify-between cursor-pointer hover:bg-gray-200 rounded p-2 transition-colors"
                    onClick={() => onSearchClick(search)}
                  >
                    <div className="flex-1">
                      <div className="font-inter font-normal text-gray-700 text-sm truncate">
                        {search}
                      </div>
                    </div>
                    <ChevronRightIcon className="w-4 h-4 text-gray-400" />
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <p className="text-sm text-gray-500 italic ml-2">Your search history will appear here</p>
        )}
      </ScrollArea>

      {/* Fixed User Profile Section at bottom */}
      <div className="mt-auto flex-shrink-0">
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

export const GroundwaterStatusSection = () => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: 'assistant',
      content: "Hi, I'm INGRES Virtual Assistant. You can ask me about groundwater recharge, extraction, safe/critical zones, or historical data.\n\nTry asking: 'What is the groundwater status of Maharashtra in 2022?'"
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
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
      content: input
    };

    setMessages(prev => [...prev, userMessage]);
    
    // Add to recent searches (remove duplicates and limit to 10)
    setRecentSearches(prev => {
      const filtered = prev.filter(search => search !== input);
      return [input, ...filtered].slice(0, 10);
    });
    
    setInput('');
    setIsLoading(true);

    try {
      const response = await queryGroundwater(input);
      
      // Clean up the response data to remove quotes and brackets
      let cleanData = null;
      if (response.parsed || response.data) {
        cleanData = response.parsed || response.data;
        
        // Convert object to a clean format
        if (typeof cleanData === 'object') {
          // If it's an array of results, keep it as is for table display
          if (Array.isArray(cleanData)) {
            cleanData = { results: cleanData };
          }
          // Otherwise, convert to a simple key-value format
          else {
            const simpleData = {};
            Object.entries(cleanData).forEach(([key, value]) => {
              if (value !== null && value !== undefined && value !== '') {
                simpleData[key] = value;
              }
            });
            cleanData = simpleData;
          }
        }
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

  const handleSearchClick = (searchText) => {
    setInput(searchText);
    // Optionally focus on the input field
    setTimeout(() => {
      document.querySelector('input')?.focus();
    }, 100);
  };

  const handleNewChat = () => {
    setMessages([
      {
        id: 1,
        role: 'assistant',
        content: "Hi, I'm INGRES Virtual Assistant. You can ask me about groundwater recharge, extraction, safe/critical zones, or historical data.\n\nTry asking: 'What is the groundwater status of Maharashtra in 2022?'"
      }
    ]);
    setInput('');
  };

  const handleClearRecent = () => {
    setRecentSearches([]);
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <div className="w-full h-full bg-gray-50 flex">
      <InfoSection
        recentSearches={recentSearches}
        onSearchClick={handleSearchClick}
        onNewChat={handleNewChat}
        onClearRecent={handleClearRecent}
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={toggleSidebar}
      />
      
      <div className="flex-1 flex flex-col">
        <header className="w-full h-16 bg-white border-b border-gray-200 flex-shrink-0">
          <div className="flex items-center justify-between h-full px-6">
            {!isSidebarOpen && (
              <Button
                variant="ghost"
                size="sm"
                className="w-8 h-8 p-0 mr-2"
                onClick={toggleSidebar}
              >
                <PanelLeftOpen className="w-4 h-4" />
              </Button>
            )}
            <div className="font-inter font-normal text-gray-800 text-lg flex items-center gap-2">
              INGRES Virtual Assistant
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" size="icon" className="w-10 h-10 p-0">
                <img
                  className="w-5 h-5"
                  alt="Settings"
                  src="https://c.animaapp.com/mfdg19mjyz3AIn/img/button-7.svg"
                />
              </Button>
              <Button variant="ghost" size="icon" className="w-10 h-10 p-0">
                <img
                  className="w-5 h-5"
                  alt="Help"
                  src="https://c.animaapp.com/mfdg19mjyz3AIn/img/button-3.svg"
                />
              </Button>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto px-6 py-4">
          <div className="max-w-4xl mx-auto">
            {messages.map((message) => (
              <Message
                key={message.id}
                role={message.role}
                content={message.content}
                data={message.data}
              />
            ))}
            {isLoading && (
              <div className="flex items-start gap-4 mb-4">
                <Avatar className="w-8 h-8 flex-shrink-0">
                  <AvatarImage src="https://c.animaapp.com/mfdg19mjyz3AIn/img/overlay.svg" />
                  <AvatarFallback>AI</AvatarFallback>
                </Avatar>
                <div className="flex space-x-1 items-center">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </main>

        <footer className="w-full p-4 border-t border-gray-200 bg-white">
          <div className="max-w-4xl mx-auto">
            <form onSubmit={handleSendMessage} className="relative">
              <Input
                className="w-full pl-4 pr-12 py-4 rounded-lg border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                placeholder="Ask about groundwater"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isLoading}
              />
              <Button
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 p-0"
                variant="ghost"
                size="icon"
                disabled={!input.trim() || isLoading}
              >
                <img
                  className="w-5 h-5"
                  alt="Send"
                  src="https://c.animaapp.com/mfdg19mjyz3AIn/img/button-4.svg"
                />
              </Button>
            </form>
            <p className="text-xs text-gray-500 mt-2 text-center">
              <span className="w-3 h-3 bg-yellow-100 rounded-full inline-flex items-center justify-center mr-1">⚠</span>
              INGRES Virtual Assistant can make mistakes. Consider checking important information.
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default GroundwaterStatusSection;
