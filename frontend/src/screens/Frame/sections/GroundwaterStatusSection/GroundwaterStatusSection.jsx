import React, { useState, useRef, useEffect } from 'react';
import { Send, MapPin, BarChart3, Droplets, Navigation, Layers, Info, ChevronRight, MessageSquarePlus, History, X } from 'lucide-react';
import OpenLayersGroundwaterMap from './OpenLayersGroundwaterMap';
import 'ol/ol.css';

// Import the state data from the map component for state detection
import { stateGroundwaterData, categoryColors } from './OpenLayersGroundwaterMap';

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

// Message component
const Message = ({ role, content, data, source }) => {
  if (role === 'user') {
    return (
      <div className="flex items-start gap-3 justify-end mb-4">
        <div className="max-w-[85%]">
          <Card className="bg-blue-50 border-blue-200">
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
    if (!data || (!data.results && !data.parsed)) return null;

    return (
      <div className="mt-6 space-y-4">
        {data.results && data.results.length > 0 && (
          <div className="space-y-4">
            {data.results.map((result, index) => (
              <div key={index} className="bg-gradient-to-br from-white to-gray-50 rounded-xl border border-gray-200 shadow-sm p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {result.state && (
                    <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
                      <div className="text-xs font-medium text-blue-600 uppercase tracking-wide mb-1">State</div>
                      <div className="text-lg font-semibold text-blue-900">{result.state}</div>
                    </div>
                  )}
                  {result.year && (
                    <div className="bg-green-50 rounded-lg p-4 border border-green-100">
                      <div className="text-xs font-medium text-green-600 uppercase tracking-wide mb-1">Year</div>
                      <div className="text-lg font-semibold text-green-900">{result.year}</div>
                    </div>
                  )}
                  {result.extraction_bcm && (
                    <div className="bg-orange-50 rounded-lg p-4 border border-orange-100">
                      <div className="text-xs font-medium text-orange-600 uppercase tracking-wide mb-1">Extraction</div>
                      <div className="text-lg font-semibold text-orange-900">{result.extraction_bcm} BCM</div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex items-start gap-3 mb-4">
      <div className="w-8 h-8 bg-slate-800 rounded-full flex items-center justify-center flex-shrink-0">
        <Droplets className="w-4 h-4 text-white" />
      </div>
      <div className="flex-1 max-w-[85%]">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-4">
            <div className="text-gray-800 text-sm leading-relaxed">{content}</div>
            {renderDataContent()}
          </div>
          {source && (
            <div className="px-4 py-3 bg-gray-50 border-t border-gray-100">
              <div className="flex items-center text-xs text-gray-500">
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
      content: "Hello! I'm your Groundwater Assistant. I can help you with:\n\n• Groundwater data and statistics\n• State-wise groundwater maps\n• Definitions and explanations\n• Current exploitation levels\n\nTry asking:\n• 'Show me Punjab map' or 'Karnataka groundwater map'\n• 'What is BCM?'\n• 'Tell me about groundwater extraction'\n\nI have maps available for: Delhi, Punjab, Haryana, Rajasthan, Gujarat, Maharashtra, Tamil Nadu, Karnataka, Andhra Pradesh, Telangana, West Bengal, Uttar Pradesh, Bihar, Madhya Pradesh, Odisha, Kerala, Assam, Jharkhand, Chhattisgarh, Himachal Pradesh, Jammu and Kashmir, Uttarakhand, Goa, Tripura, Manipur, Meghalaya, Nagaland, Arunachal Pradesh, Mizoram, Sikkim, Chandigarh, Puducherry, Andaman and Nicobar Islands, Lakshadweep, Dadra and Nagar Haveli and Daman and Diu, and Ladakh."
    }
  ]);
  
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentView, setCurrentView] = useState('chat');
  const [mapCategory, setMapCategory] = useState('all');
  const [selectedMapState, setSelectedMapState] = useState('Delhi');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const detectStateFromQuery = (query) => {
    const queryLower = query.toLowerCase();
    const availableStates = Object.keys(stateGroundwaterData);
    
    for (const state of availableStates) {
      if (queryLower.includes(state.toLowerCase())) {
        return state;
      }
    }
    
    const stateVariations = {
      'ap': 'Andhra Pradesh',
      'tn': 'Tamil Nadu',
      'wb': 'West Bengal',
      'bengaluru': 'Karnataka',
      'mumbai': 'Maharashtra',
      'chennai': 'Tamil Nadu',
      'hyderabad': 'Telangana',
      'kolkata': 'West Bengal',
      'lucknow': 'Uttar Pradesh',
      'kanpur': 'Uttar Pradesh',
      'agra': 'Uttar Pradesh',
      'varanasi': 'Uttar Pradesh',
      'patna': 'Bihar',
      'gaya': 'Bihar',
      'bhagalpur': 'Bihar',
      'muzaffarpur': 'Bihar',
      'bhopal': 'Madhya Pradesh',
      'indore': 'Madhya Pradesh',
      'jabalpur': 'Madhya Pradesh',
      'gwalior': 'Madhya Pradesh',
      'bhubaneswar': 'Odisha',
      'cuttack': 'Odisha',
      'rourkela': 'Odisha',
      'sambalpur': 'Odisha',
      'thiruvananthapuram': 'Kerala',
      'trivandrum': 'Kerala',
      'kochi': 'Kerala',
      'cochin': 'Kerala',
      'kozhikode': 'Kerala',
      'calicut': 'Kerala',
      'thrissur': 'Kerala',
      'trichur': 'Kerala',
      'guwahati': 'Assam',
      'silchar': 'Assam',
      'dibrugarh': 'Assam',
      'jorhat': 'Assam',
      'ranchi': 'Jharkhand',
      'jamshedpur': 'Jharkhand',
      'dhanbad': 'Jharkhand',
      'bokaro': 'Jharkhand',
      'raipur': 'Chhattisgarh',
      'bhilai': 'Chhattisgarh',
      'bilaspur': 'Chhattisgarh',
      'korba': 'Chhattisgarh',
      'shimla': 'Himachal Pradesh',
      'mandi': 'Himachal Pradesh',
      'dharamsala': 'Himachal Pradesh',
      'solan': 'Himachal Pradesh',
      'srinagar': 'Jammu and Kashmir',
      'jammu': 'Jammu and Kashmir',
      'anantnag': 'Jammu and Kashmir',
      'baramulla': 'Jammu and Kashmir',
      'dehradun': 'Uttarakhand',
      'haridwar': 'Uttarakhand',
      'nainital': 'Uttarakhand',
      'almora': 'Uttarakhand',
      'panaji': 'Goa',
      'panjim': 'Goa',
      'margao': 'Goa',
      'vasco': 'Goa',
      'agartala': 'Tripura',
      'udaipur tripura': 'Tripura',
      'imphal': 'Manipur',
      'thoubal': 'Manipur',
      'churachandpur': 'Manipur',
      'bishnupur': 'Manipur',
      'shillong': 'Meghalaya',
      'tura': 'Meghalaya',
      'jowai': 'Meghalaya',
      'nongpoh': 'Meghalaya',
      'kohima': 'Nagaland',
      'dimapur': 'Nagaland',
      'mokokchung': 'Nagaland',
      'tuensang': 'Nagaland',
      'itanagar': 'Arunachal Pradesh',
      'naharlagun': 'Arunachal Pradesh',
      'pasighat': 'Arunachal Pradesh',
      'tawang': 'Arunachal Pradesh',
      'aizawl': 'Mizoram',
      'lunglei': 'Mizoram',
      'saiha': 'Mizoram',
      'champhai': 'Mizoram',
      'gangtok': 'Sikkim',
      'namchi': 'Sikkim',
      'gyalshing': 'Sikkim',
      'mangan': 'Sikkim',
      'chandigarh': 'Chandigarh',
      'sector 17': 'Chandigarh',
      'sector 22': 'Chandigarh',
      'sector 35': 'Chandigarh',
      'puducherry': 'Puducherry',
      'pondicherry': 'Puducherry',
      'karaikal': 'Puducherry',
      'mahe': 'Puducherry',
      'port blair': 'Andaman and Nicobar Islands',
      'car nicobar': 'Andaman and Nicobar Islands',
      'mayabunder': 'Andaman and Nicobar Islands',
      'diglipur': 'Andaman and Nicobar Islands',
      'kavaratti': 'Lakshadweep',
      'agatti': 'Lakshadweep',
      'minicoy': 'Lakshadweep',
      'amini': 'Lakshadweep',
      'daman': 'Dadra and Nagar Haveli and Daman and Diu',
      'diu': 'Dadra and Nagar Haveli and Daman and Diu',
      'silvassa': 'Dadra and Nagar Haveli and Daman and Diu',
      'amli': 'Dadra and Nagar Haveli and Daman and Diu',
      'leh': 'Ladakh',
      'kargil': 'Ladakh',
      'nubra': 'Ladakh',
      'zanskar': 'Ladakh'
    };
    
    for (const [key, state] of Object.entries(stateVariations)) {
      if (queryLower.includes(key)) {
        return state;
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
    } else {
      const availableStates = Object.keys(stateGroundwaterData);
      const errorMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: `I don't have groundwater map data for ${stateName} yet. Available states are: ${availableStates.join(', ')}.\n\nTry asking for one of these states instead!`,
        timestamp: new Date().toISOString()
      };
      
      setMessages(prev => [...prev, errorMessage]);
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
      userInputValue.toLowerCase().includes(keyword.toLowerCase())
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
      setIsLoading(false);
      return;
    }

    try {
      const response = await queryGroundwater(userInputValue);
      const assistantMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: response.answer || "I received your query but couldn't provide a proper response.",
        source: response.source,
        data: response.data
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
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

  return (
    <div className="flex flex-col h-full bg-white max-w-full">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-slate-50 flex-shrink-0">
        <h2 className="text-lg font-semibold text-slate-800 flex items-center">
          <Droplets className="w-5 h-5 mr-2 text-slate-800" />
          Groundwater Assistant
        </h2>
        <div className="flex space-x-2">
          <button
            onClick={() => setCurrentView('chat')}
            className={`flex items-center px-3 py-1.5 rounded-md text-sm transition-colors ${
              currentView === 'chat'
                ? 'bg-slate-800 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            <BarChart3 className="w-4 h-4 mr-1" />
            Chat
          </button>
          <button
            onClick={() => setCurrentView('map')}
            className={`flex items-center px-3 py-1.5 rounded-md text-sm transition-colors ${
              currentView === 'map'
                ? 'bg-slate-800 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            <Navigation className="w-4 h-4 mr-1  " />
            Map
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 min-h-0">
        {currentView === 'chat' ? (
          <div className="w-full h-full bg-white flex flex-col min-h-0">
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
                    />
                  ))}
                  {isLoading && (
                    <div className="flex items-start gap-3 mb-4">
                      <div className="w-8 h-8 bg-slate-800 rounded-full flex items-center justify-center flex-shrink-0">
                      <Droplets className="w-4 h-4 text-white" />
                      </div>
                      <div className="flex-1 max-w-[85%]">
                        <Card className="bg-slate-100 border-slate-200">
                          <CardContent>
                            <div className="flex items-center space-x-2">
                              <div className="w-2 h-2 rounded-full bg-gray-500 animate-bounce"></div>
                              <div className="w-2 h-2 rounded-full bg-gray-500 animate-bounce" style={{ animationDelay: '300ms' }}></div>
                              <div className="w-2 h-2 rounded-full bg-gray-500 animate-bounce" style={{ animationDelay: '600ms' }}></div>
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
                    className="w-full pl-4 pr-4 py-3 rounded-xl border-2 border-slate-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 text-sm shadow-sm"
                    placeholder="Ask about groundwater or request a state map (e.g., 'Show me Punjab map')..."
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
                  className="h-12 w-12 p-0 rounded-xl bg-slate-800 hover:bg-slate-900 text-white flex items-center justify-center transition-colors flex-shrink-0 disabled:opacity-50"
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
          <div className="h-full">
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

