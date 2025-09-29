
// // const API_BASE_URL = 'http://127.0.0.1:8000';

// // export const queryGroundwater = async (query) => {
// //   if (!query?.trim()) {
// //     return {
// //       answer: 'Please enter a valid query.',
// //       data: null,
// //       error: 'Empty query'
// //     };
// //   }

// //   const url = `${API_BASE_URL}/query?user_query=${encodeURIComponent(query)}`;
// //   console.log('Making request to:', url);

// //   try {
// //     const response = await fetch(url, {
// //       method: 'GET',
// //       headers: {
// //         'Accept': 'application/json',
// //         'Content-Type': 'application/json',
// //       },
// //       mode: 'cors',
// //       credentials: 'same-origin'
// //     });

// //     console.log('Response status:', response.status);

// //     if (!response.ok) {
// //       const errorText = await response.text();
// //       console.error('API Error:', errorText);
// //       throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
// //     }

// //     const data = await response.json();
// //     console.log('API Response:', data);

// //     // Handle the actual API response format
// //     if (data.error) {
// //       return {
// //         answer: 'Sorry, there was an error processing your request.',
// //         error: data.error,
// //         data: null,
// //         originalData: data
// //       };
// //     }

// //     // Return structured response based on actual API format
// //     return {
// //       query: data.query,
// //       intent: data.intent,
// //       responseType: data.response_type,
// //       response: data.response,
// //       dataCount: data.data_count,
// //       answer: data.response || `Query processed: ${data.query}`,
// //       data: data.data || null, // For structured data if returned
// //       error: null,
// //       originalData: data
// //     };

// //   } catch (error) {
// //     console.error('Error querying groundwater data:', error);
// //     return {
// //       answer: 'Sorry, there was an error processing your request. Please try again later.',
// //       error: error.message,
// //       data: null,
// //       originalData: null
// //     };
// //   }
// // };

// const API_BASE_URL = 'http://127.0.0.1:8000';

// export const queryGroundwater = async (query) => {
//   if (!query?.trim()) {
//     return {
//       answer: 'Please enter a valid query.',
//       data: null,
//       image: null,
//       error: 'Empty query'
//     };
//   }

//   const url = `${API_BASE_URL}/query?user_query=${encodeURIComponent(query)}`;
//   console.log('Making request to:', url);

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

//     console.log('Response status:', response.status);

//     if (!response.ok) {
//       const errorText = await response.text();
//       console.error('API Error:', errorText);
//       throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
//     }

//     const data = await response.json();
//     console.log('API Response:', data);

//     // Handle the actual API response format
//     if (data.error) {
//       return {
//         answer: 'Sorry, there was an error processing your request.',
//         error: data.error,
//         data: null,
//         image: null,
//         originalData: data
//       };
//     }

//     // ✅ FIXED: Return structured response with image field captured
//     return {
//       query: data.query,
//       intent: data.intent,
//       responseType: data.response_type,
//       chartType: data.chart_type,
//       metric: data.metric,
//       response: data.response,
//       dataCount: data.data_count,
//       image: data.image, // ✅ CRITICAL FIX: Capture image from API
//       answer: data.response || `Query processed: ${data.query}`,
//       data: data.data || null,
//       error: null,
//       originalData: data
//     };

//   } catch (error) {
//     console.error('Error querying groundwater data:', error);
//     return {
//       answer: 'Sorry, there was an error processing your request. Please try again later.',
//       error: error.message,
//       data: null,
//       image: null,
//       originalData: null
//     };
//   }
// };

const API_BASE_URL = 'http://127.0.0.1:8000';

export const queryGroundwater = async (query) => {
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

    if (data?.error) {
      return {
        answer: 'Sorry, there was an error processing your request.',
        error: data.error,
        data: null,
        image: null,
        originalData: data
      };
    }

    return {
      query: data?.query || null,
      intent: data?.intent || null,
      responseType: data?.response_type || null,
      chartType: data?.chart_type || null,
      metric: data?.metric || null,
      response: data?.response || null,
      dataCount: data?.data_count || 0,
      image: data?.image || null, // Ensure image is captured
      answer: data?.response || `Query processed: ${data?.query || ''}`,
      data: data?.data || null,
      error: null,
      originalData: data || null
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
