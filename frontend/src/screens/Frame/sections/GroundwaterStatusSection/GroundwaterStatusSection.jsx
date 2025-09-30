import React, { useState, useRef, useEffect } from 'react';
import { Send, MapPin, BarChart3, Droplets, Navigation, Layers, Info, ChevronRight, MessageSquarePlus, History, X } from 'lucide-react';
import OpenLayersGroundwaterMap from './OpenLayersGroundwaterMap';
import 'ol/ol.css';

// Import the state data from the map component for state detection
import { stateGroundwaterData, categoryColors } from './OpenLayersGroundwaterMap';

// API configuration - defined inline
const API_BASE_URL = 'http://127.0.0.1:8000';

const queryGroundwater = async (query) => {
  if (!query?.trim()) {
    return {
      answer: 'Please enter a valid query.',
      data: null,
      image: null,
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

    if (data.error) {
      return {
        answer: 'Sorry, there was an error processing your request.',
        error: data.error,
        data: null,
        image: null,
        originalData: data
      };
    }

    // Return structured response with image field captured
    return {
      query: data.query,
      intent: data.intent,
      responseType: data.response_type,
      chartType: data.chart_type,
      metric: data.metric,
      response: data.response,
      dataCount: data.data_count,
      image: data.image, // Capture image from API
      answer: data.response || `Query processed: ${data.query}`,
      data: data.data || null,
      error: null,
      originalData: data
    };

  } catch (error) {
    console.error('Error querying groundwater data:', error);
    return {
      answer: 'Sorry, there was an error processing your request. Please try again later.',
      error: error.message,
      data: null,
      image: null,
      originalData: null
    };
  }
};

// UI Components
const Card = ({ children, className }) => (
  <div className={`rounded-lg border bg-card text-card-foreground shadow-sm ${className}`}>
    {children}
  </div>
);

const CardContent = ({ children, className }) => (
  <div className={`p-4 ${className}`}>
    {children}
  </div>
);

// Message component with proper image rendering and typing animation for all AI responses
const Message = ({ role, content, data, source, typingAnimation, isAssistant = false }) => {
  if (role === 'user') {
    return (
      <div className="flex items-start gap-3 justify-end mb-4 animate-in slide-in-from-right duration-500">
        <div className="max-w-[85%]">
          <Card className="bg-blue-50 border-blue-200 shadow-sm hover:shadow-md transition-all duration-200">
            <CardContent>
              <div className="text-gray-800 text-sm leading-relaxed">{content}</div>
            </CardContent>
          </Card>
        </div>
        <div className="w-8 h-8 bg-slate-800 rounded-full flex items-center justify-center flex-shrink-0">
          <span className="text-white text-xs font-bold">U</span>
        </div>
      </div>
    );
  }

  const renderDataContent = () => {
    if (!data) return null;

    const parseGroundwaterResponse = (responseText) => {
      if (!responseText) return [];

      const dataPart = responseText.split(':')[1] || responseText;
      const parts = dataPart.split(/(\p{Emoji_Presentation}|\p{Emoji}\uFE0F)/u).filter(part => part.trim());
      const extractedData = [];

      for (let i = 0; i < parts.length; i += 2) {
        const emoji = parts[i]?.trim();
        const text = parts[i + 1]?.trim();

        if (emoji && text && text.includes(':')) {
          const [label, value] = text.split(':').map(s => s.trim());
          if (label && value) {
            extractedData.push({ emoji, label, value });
          }
        }
      }

      if (extractedData.length === 0) {
        const pattern = /(\p{Emoji_Presentation}|\p{Emoji}\uFE0F)\s*([^:]+):\s*([^🔄💰🌧️]+)/gu;
        let match;
        while ((match = pattern.exec(dataPart)) !== null) {
          extractedData.push({
            emoji: match[1],
            label: match[2].trim(),
            value: match[3].trim()
          });
        }
      }

      return extractedData;
    };

    const groundwaterData = data.response ? parseGroundwaterResponse(data.response) : [];
    const imageData = data.image || data.originalData?.image || null;

    return (
      <div className="mt-6 space-y-4">
        {/* Display text response if available */}
        {data.response && groundwaterData.length > 0 && (
          <div className="bg-slate-800 rounded-xl border border-gray-600 shadow-sm p-6">
            <h4 className="text-lg font-semibold text-gray-200 mb-4 flex items-center">
              <Droplets className="w-5 h-5 mr-2 text-blue-400" />
              Groundwater Status Details
            </h4>

            <div className="space-y-3">
              {groundwaterData.map((item, index) => (
                <div key={index} className="bg-slate-700 rounded-lg p-4 border border-gray-600 shadow-sm hover:shadow-md transition-all duration-200 animate-in slide-in-from-bottom duration-300" style={{ animationDelay: `${index * 100}ms` }}>
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-300">
                        {item.label}
                      </div>
                      <div className="text-lg font-bold text-white mt-1">
                        {item.value}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {groundwaterData.length === 0 && (
              <div className="text-sm text-gray-300 leading-relaxed whitespace-pre-line bg-slate-700 rounded-lg p-4 border border-gray-600">
                {data.response}
              </div>
            )}
          </div>
        )}

        {/* Display image if present */}
        {imageData && (
          <div className="bg-slate-800 rounded-xl border border-gray-600 shadow-sm p-6">
            <h4 className="text-lg font-semibold text-gray-200 mb-4 flex items-center">
              <BarChart3 className="w-5 h-5 mr-2 text-green-400" />
              {data.originalData?.chart_type ? 
                `${data.originalData.chart_type.charAt(0).toUpperCase() + data.originalData.chart_type.slice(1)} Chart` : 
                'Visualization'}
              {data.originalData?.metric && ` - ${data.originalData.metric}`}
            </h4>
            <div className="flex justify-center bg-gray-900 rounded-lg p-4">
              <img
                src={imageData}
                alt="Data visualization"
                className="max-w-full h-auto rounded-lg shadow-md"
                style={{ maxHeight: '500px' }}
                onError={(e) => {
                  console.error('Image failed to load');
                  console.log('Image data length:', imageData?.length);
                  console.log('Image data preview:', imageData?.substring(0, 100));
                  e.target.style.display = 'none';
                  const errorDiv = document.createElement('div');
                  errorDiv.className = 'text-red-400 text-sm p-4';
                  errorDiv.textContent = 'Failed to load image';
                  e.target.parentElement.appendChild(errorDiv);
                }}
                onLoad={(e) => {
                  console.log('Image loaded successfully');
                  console.log('Image dimensions:', e.target.naturalWidth, 'x', e.target.naturalHeight);
                }}
              />
            </div>
            {data.originalData?.query && (
              <div className="mt-4 text-xs text-gray-400 text-center">
                Query: {data.originalData.query}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex items-start gap-3 mb-4 animate-in slide-in-from-left duration-500">
      <div className="w-8 h-8 bg-slate-800 rounded-full flex items-center justify-center flex-shrink-0">
        <Droplets className="w-4 h-4 text-white" />
      </div>
      <div className="flex-1 max-w-[85%]">
        <div className="bg-slate-800 rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden">
          <div className="p-4">
            <div className="text-white text-sm leading-relaxed">
              {isAssistant && typingAnimation?.isTyping ? (
                <>
                  {typingAnimation.displayedText}
                  {typingAnimation.isTyping && <span className="animate-pulse text-white font-bold ml-1">|</span>}
                </>
              ) : (
                content
              )}
            </div>
            {renderDataContent()}
          </div>
          {source && (
            <div className="px-4 py-3 bg-slate-700 border-t border-gray-600">
              <div className="flex items-center text-xs text-gray-300">
                <Info className="w-3 h-3 mr-1.5" />
                Source: {source}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const GroundwaterStatusSection = ({ 
  isMobile = false, 
  isSidebarOpen = false, 
  onToggleSidebar = () => {} 
}) => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: 'assistant',
      content: "Hello! I'm your Groundwater Assistant."
    }
  ]);

  const [typingAnimations, setTypingAnimations] = useState(new Map([
    [1, {
      displayedText: "",
      isTyping: true,
      currentIndex: 0
    }]
  ])); // Track typing state for each message ID
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentView, setCurrentView] = useState('chat');
  const [mapCategory, setMapCategory] = useState('all');
  const [selectedMapState, setSelectedMapState] = useState('Delhi');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Typing animation for assistant messages (character by character)
  useEffect(() => {
    const typingSpeed = 60; // milliseconds per character - ChatGPT-like smooth typing

    // Find all assistant messages that need typing animation
    const assistantMessages = messages.filter(msg => msg.role === 'assistant');

    assistantMessages.forEach(message => {
      const currentAnimation = typingAnimations.get(message.id);

      // If message is not in animations map or animation is complete, skip
      if (!currentAnimation || !currentAnimation.isTyping) return;

      const timer = setInterval(() => {
        setTypingAnimations(prev => {
          const newAnimations = new Map(prev);
          const animation = newAnimations.get(message.id);

          if (!animation) return prev;

          if (animation.currentIndex >= message.content.length) {
            // Animation complete
            newAnimations.set(message.id, {
              displayedText: message.content,
              isTyping: false,
              currentIndex: message.content.length
            });
          } else {
            // Continue typing character by character
            newAnimations.set(message.id, {
              displayedText: message.content.slice(0, animation.currentIndex + 1),
              isTyping: true,
              currentIndex: animation.currentIndex + 1
            });
          }

          return newAnimations;
        });
      }, typingSpeed);

      return () => clearInterval(timer);
    });
  }, [messages, typingAnimations]);

  const detectStateFromQuery = (query) => {
    const queryLower = query.toLowerCase();
    const availableStates = Object.keys(stateGroundwaterData);

    // First check if any available state name is in the query
    for (const state of availableStates) {
      if (queryLower.includes(state.toLowerCase())) {
        return state;
      }
    }

    // Then check state variations
    const stateVariations = {
      'ap': 'Andhra Pradesh',
      'tn': 'Tamil Nadu',
      'wb': 'West Bengal',
      'bengaluru': 'Karnataka',
      'mumbai': 'Maharashtra',
      'chennai': 'Tamil Nadu',
      'hyderabad': 'Telangana',
      'kolkata': 'West Bengal',
      'delhi': 'Delhi',
      'new delhi': 'Delhi',
      'central delhi': 'Delhi',
      'kerala': 'Kerala' // Add Kerala back to variations if needed
    };

    for (const [key, state] of Object.entries(stateVariations)) {
      if (queryLower.includes(key)) {
        // Check if the state exists in available data
        if (availableStates.includes(state)) {
          return state;
        }
      }
    }

    return null;
  };

  const handleMapRequest = (stateName) => {
    if (stateGroundwaterData[stateName]) {
      setSelectedMapState(stateName);
      setCurrentView('map');
      
      const mapMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: `Displaying groundwater exploitation map for ${stateName}. The map shows different areas color-coded by their groundwater exploitation status:\n\n🟢 Safe: < 70% exploitation\n🟡 Semi Critical: 70-90% exploitation  \n🔴 Critical: 90-100% exploitation\n🔴 Over Exploited: > 100% exploitation\n\nYou can use the controls to filter by category and switch between different states.`,
        timestamp: new Date().toISOString()
      };
      
      setMessages(prev => [...prev, mapMessage]);
      // Initialize typing animation for the new message
      setTypingAnimations(prev => {
        const newAnimations = new Map(prev);
        newAnimations.set(mapMessage.id, {
          displayedText: "",
          isTyping: true,
          currentIndex: 0
        });
        return newAnimations;
      });
    } else {
      const availableStates = Object.keys(stateGroundwaterData);
      const errorMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: `I don't have groundwater map data for ${stateName} yet. Available states are: ${availableStates.join(', ')}.\n\nTry asking for one of these states instead!`,
        timestamp: new Date().toISOString()
      };
      
      setMessages(prev => [...prev, errorMessage]);
      // Initialize typing animation for the new message
      setTypingAnimations(prev => {
        const newAnimations = new Map(prev);
        newAnimations.set(errorMessage.id, {
          displayedText: "",
          isTyping: true,
          currentIndex: 0
        });
        return newAnimations;
      });
    }
  };

  const handleSendMessage = async (e) => {
    if (e) e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userInputValue = input.trim();
    const userMessage = {
      id: Date.now(),
      role: 'user',
      content: userInputValue,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    const mapKeywords = ['map', 'show map', 'show me', 'display map', 'view map', 'groundwater map'];
    const isMapRequest = mapKeywords.some(keyword => 
      userInputValue.toLowerCase().includes(keyword.toLowerCase()) &&
      !userInputValue.toLowerCase().includes('chart') &&
      !userInputValue.toLowerCase().includes('graph')
    );
    
    const detectedState = detectStateFromQuery(userInputValue);

    if (isMapRequest && detectedState) {
      handleMapRequest(detectedState);
      setIsLoading(false);
      return;
    } else if (isMapRequest) {
      setCurrentView('map');
      const mapMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: `I'll show you the groundwater map. Currently displaying ${selectedMapState}. You can switch to other available states using the dropdown on the map.`,
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, mapMessage]);
      // Initialize typing animation for the new message
      setTypingAnimations(prev => {
        const newAnimations = new Map(prev);
        newAnimations.set(mapMessage.id, {
          displayedText: "",
          isTyping: true,
          currentIndex: 0
        });
        return newAnimations;
      });
      setIsLoading(false);
      return;
    }

    try {
      const response = await queryGroundwater(userInputValue);
      console.log('API Response received:', response);
      
      const assistantMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: response.answer || "I received your query but couldn't provide a proper response.",
        source: response.source,
        data: {
          response: response.response,
          image: response.image,
          originalData: response.originalData
        }
      };

      console.log('Assistant message created:', assistantMessage);
      setMessages(prev => [...prev, assistantMessage]);
      // Initialize typing animation for the new message
      setTypingAnimations(prev => {
        const newAnimations = new Map(prev);
        newAnimations.set(assistantMessage.id, {
          displayedText: "",
          isTyping: true,
          currentIndex: 0
        });
        return newAnimations;
      });
    } catch (error) {
      console.error('Error in handleSendMessage:', error);
      const errorMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: 'Sorry, I encountered an error processing your request. Please try again.'
      };
      setMessages(prev => [...prev, errorMessage]);
      // Initialize typing animation for the error message
      setTypingAnimations(prev => {
        const newAnimations = new Map(prev);
        newAnimations.set(errorMessage.id, {
          displayedText: "",
          isTyping: true,
          currentIndex: 0
        });
        return newAnimations;
      });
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

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-slate-50 to-white max-w-full">
      <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-white/80 backdrop-blur-sm flex-shrink-0">
        <h2 className="text-lg font-semibold text-slate-800 flex items-center">
          <Droplets className="w-5 h-5 mr-2 text-slate-800" />
          Groundwater Assistant
        </h2>
        <div className="flex space-x-2">
          <button
            onClick={() => setCurrentView('chat')}
            className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 transform hover:scale-105 ${
              currentView === 'chat'
                ? 'bg-slate-800 text-white shadow-lg'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300 hover:shadow-md'
            }`}
          >
            <BarChart3 className="w-4 h-4 mr-2" />
            Chat
          </button>
          <button
            onClick={() => setCurrentView('map')}
            className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 transform hover:scale-105 ${
              currentView === 'map'
                ? 'bg-slate-800 text-white shadow-lg'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300 hover:shadow-md'
            }`}
          >
            <Navigation className="w-4 h-4 mr-2" />
            Map
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0">
        {currentView === 'chat' ? (
          <div className="w-full h-full bg-white flex flex-col min-h-0 animate-in fade-in slide-in-from-left duration-300">
            <main className="flex-1 min-h-0 overflow-hidden p-4">
              <div className="h-full flex flex-col min-h-0">
                <div className="flex-1 overflow-y-auto space-y-3">
                  {messages.map((message) => (
                    <Message
                      key={message.id}
                      role={message.role}
                      content={message.content}
                      data={message.data}
                      source={message.source}
                      typingAnimation={typingAnimations.get(message.id)}
                      isAssistant={message.role === 'assistant'}
                    />
                  ))}
                  {isLoading && (
                    <div className="flex items-start gap-3 mb-4 animate-in fade-in duration-300">
                      <div className="w-8 h-8 bg-slate-800 rounded-full flex items-center justify-center flex-shrink-0">
                        <Droplets className="w-4 h-4 text-white" />
                      </div>
                      <div className="flex-1 max-w-[85%]">
                        <Card className="bg-slate-100 border-slate-200 shadow-sm">
                          <CardContent>
                            <div className="flex items-center space-x-2">
                              <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
                              <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" style={{ animationDelay: '200ms' }}></div>
                              <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" style={{ animationDelay: '400ms' }}></div>
                              <span className="text-sm text-gray-600 ml-2">Thinking...</span>
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} className="h-4" />
                </div>
              </div>
            </main>

            <footer className="flex-shrink-0 border-t border-gray-200 bg-white p-4">
              <div className="w-full flex gap-3">
                <div className="relative flex-1">
                  <input
                    className="w-full pl-4 pr-4 py-3 rounded-xl border-2 border-slate-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 text-sm shadow-sm transition-all duration-200 focus:shadow-md"
                    placeholder="Ask about groundwater or request a chart/map (e.g., 'Show rainfall chart for Central Delhi 2023')..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    disabled={isLoading}
                  />
                </div>
                <button
                  type="button"
                  onClick={handleSendMessage}
                  disabled={!input.trim() || isLoading}
                  className="h-12 w-12 p-0 rounded-xl bg-slate-800 hover:bg-slate-900 text-white flex items-center justify-center transition-all duration-200 transform hover:scale-105 flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
                >
                  {isLoading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </button>
              </div>
            </footer>
          </div>
        ) : (
          <div className="h-full animate-in fade-in slide-in-from-right duration-300">
            <OpenLayersGroundwaterMap
              selectedCategory={mapCategory}
              setSelectedCategory={setMapCategory}
              selectedState={selectedMapState}
              setSelectedState={setSelectedMapState}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default GroundwaterStatusSection;