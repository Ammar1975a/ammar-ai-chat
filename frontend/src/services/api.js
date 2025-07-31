import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Create axios instance with default configuration
const apiClient = axios.create({
  baseURL: API,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 seconds timeout for AI responses
});

// Request interceptor for logging
apiClient.interceptors.request.use(
  (config) => {
    console.log(`🔄 API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('❌ API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for logging and error handling
apiClient.interceptors.response.use(
  (response) => {
    console.log(`✅ API Response: ${response.config.method?.toUpperCase()} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error('❌ API Response Error:', error.response?.data || error.message);
    
    // Handle different error types
    if (error.response?.status === 404) {
      throw new Error('المحادثة غير موجودة');
    } else if (error.response?.status === 500) {
      throw new Error('خطأ في الخادم، يرجى المحاولة مرة أخرى');
    } else if (error.code === 'ECONNABORTED') {
      throw new Error('انتهت مهلة الاتصال، يرجى المحاولة مرة أخرى');
    } else {
      throw new Error('حدث خطأ غير متوقع');
    }
  }
);

export const conversationAPI = {
  // Get all conversations
  getConversations: async () => {
    const response = await apiClient.get('/conversations');
    return response.data;
  },

  // Create new conversation
  createConversation: async (title = 'محادثة جديدة') => {
    const response = await apiClient.post('/conversations', { title });
    return response.data;
  },

  // Get conversation with messages
  getConversationMessages: async (conversationId) => {
    const response = await apiClient.get(`/conversations/${conversationId}/messages`);
    return response.data;
  },

  // Send message
  sendMessage: async (conversationId, content, role = 'user') => {
    const response = await apiClient.post(`/conversations/${conversationId}/messages`, {
      content,
      role
    });
    return response.data;
  },

  // Delete conversation
  deleteConversation: async (conversationId) => {
    const response = await apiClient.delete(`/conversations/${conversationId}`);
    return response.data;
  }
};

export default apiClient;