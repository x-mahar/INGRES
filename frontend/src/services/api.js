// API Configuration
const API_BASE_URL = 'http://127.0.0.1:8000';

export const queryGroundwater = async (query) => {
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
      credentials: 'same-origin' // Include credentials if needed
    });

    console.log('Response status:', response.status);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('API Error:', errorText);
      throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
    }

    const data = await response.json();
    console.log('API Response:', data);
    
    // Format the response to match what the frontend expects
    if (data.error) {
      return {
        answer: data.error,
        data: null
      };
    }

    // Handle the response format from the backend
    if (data.results || data.parsed) {
      return {
        answer: data.message || 'Here are the results for your query:',
        data: data.results || null,
        parsed: data.parsed || null,
        // Include the original data for reference
        originalData: data
      };
    }

    // Fallback for any other response format
    return {
      answer: 'Received response from server',
      data: data,
      raw: true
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
