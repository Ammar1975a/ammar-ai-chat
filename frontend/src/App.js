import React, { useState, useEffect } from 'react';
import './App.css';
import ChatInterface from './components/ChatInterface';
import ConversationHistory from './components/ConversationHistory';
import { conversationAPI } from './services/api';
import { Toaster } from './components/ui/toaster';
import { useToast } from './hooks/use-toast';
import { Loader2, AlertCircle, Wifi, WifiOff } from 'lucide-react';

function App() {
  const [conversations, setConversations] = useState([]);
  const [currentConversationId, setCurrentConversationId] = useState(null);
  const [currentConversation, setCurrentConversation] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const { toast } = useToast();

  // Monitor online status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Load conversations on startup
  useEffect(() => {
    loadConversations();
  }, []);

  // Load conversation messages when selection changes
  useEffect(() => {
    if (currentConversationId) {
      loadConversationMessages(currentConversationId);
    }
  }, [currentConversationId]);

  const loadConversations = async () => {
    try {
      setError(null);
      const data = await conversationAPI.getConversations();
      setConversations(data);
      
      // Select first conversation if none selected
      if (data.length > 0 && !currentConversationId) {
        setCurrentConversationId(data[0].id);
      }
    } catch (error) {
      console.error('Error loading conversations:', error);
      setError('فشل في تحميل المحادثات');
      toast({
        title: "خطأ في التحميل",
        description: "لم نتمكن من تحميل المحادثات. يرجى المحاولة مرة أخرى.",
        variant: "destructive",
        duration: 5000,
      });
    } finally {
      setIsInitialLoading(false);
    }
  };

  const loadConversationMessages = async (conversationId) => {
    try {
      setError(null);
      const data = await conversationAPI.getConversationMessages(conversationId);
      setCurrentConversation(data);
    } catch (error) {
      console.error('Error loading conversation messages:', error);
      setError('فشل في تحميل رسائل المحادثة');
      toast({
        title: "خطأ في التحميل",
        description: "لم نتمكن من تحميل الرسائل.",
        variant: "destructive",
        duration: 3000,
      });
    }
  };

  const handleSendMessage = async (content) => {
    if (!currentConversationId) return;
    
    try {
      setIsLoading(true);
      setError(null);
      
      // Send message and get AI response
      const response = await conversationAPI.sendMessage(currentConversationId, content, 'user');
      
      // Reload conversation to get updated messages
      await loadConversationMessages(currentConversationId);
      
      // Reload conversations list to update metadata
      await loadConversations();
      
      toast({
        title: "تم الإرسال",
        description: `تم الرد في ${response.processing_time?.toFixed(1) || '0'} ثانية`,
        duration: 3000,
      });
      
    } catch (error) {
      console.error('Error sending message:', error);
      setError('فشل في إرسال الرسالة');
      toast({
        title: "خطأ في الإرسال",
        description: error.message || "لم نتمكن من إرسال الرسالة. يرجى المحاولة مرة أخرى.",
        variant: "destructive",
        duration: 5000,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewConversation = async () => {
    try {
      setError(null);
      const newConv = await conversationAPI.createConversation();
      
      // Add to conversations list and select it
      setConversations(prev => [newConv, ...prev]);
      setCurrentConversationId(newConv.id);
      setCurrentConversation(newConv);
      
      toast({
        title: "محادثة جديدة",
        description: "تم إنشاء محادثة جديدة بنجاح",
        duration: 2000,
      });
    } catch (error) {
      console.error('Error creating conversation:', error);
      setError('فشل في إنشاء محادثة جديدة');
      toast({
        title: "خطأ في الإنشاء",
        description: "لم نتمكن من إنشاء محادثة جديدة.",
        variant: "destructive",
        duration: 3000,
      });
    }
  };

  const handleSelectConversation = (conversationId) => {
    setCurrentConversationId(conversationId);
  };

  const handleDeleteConversation = async (conversationId) => {
    try {
      setError(null);
      await conversationAPI.deleteConversation(conversationId);
      
      // Remove from list
      setConversations(prev => prev.filter(conv => conv.id !== conversationId));
      
      // If deleted conversation was selected, select another one
      if (currentConversationId === conversationId) {
        const remaining = conversations.filter(conv => conv.id !== conversationId);
        if (remaining.length > 0) {
          setCurrentConversationId(remaining[0].id);
        } else {
          setCurrentConversationId(null);
          setCurrentConversation(null);
        }
      }
      
      toast({
        title: "تم الحذف",
        description: "تم حذف المحادثة بنجاح",
        duration: 2000,
      });
    } catch (error) {
      console.error('Error deleting conversation:', error);
      toast({
        title: "خطأ في الحذف",
        description: "لم نتمكن من حذف المحادثة.",
        variant: "destructive",
        duration: 3000,
      });
    }
  };

  if (isInitialLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-100" dir="rtl">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-orange-500 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-gray-800 mb-2">جاري تحميل المساعد الذكي</h2>
          <p className="text-gray-600">يتم تحضير البيانات...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex bg-gray-100" dir="rtl">
      {/* Conversation History Sidebar */}
      <ConversationHistory
        conversations={conversations}
        currentConversationId={currentConversationId}
        onSelectConversation={handleSelectConversation}
        onNewConversation={handleNewConversation}
        onDeleteConversation={handleDeleteConversation}
        isLoading={isLoading}
      />

      {/* Main Chat Interface */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="bg-white border-b px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-orange-600 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-lg">👟</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-800">مساعد تصنيع الأحذية الذكي</h1>
                <p className="text-sm text-gray-600">متخصص في البولي يوريثان والتقنيات الحديثة</p>
                <p className="text-xs text-orange-600 font-medium">تطوير: Ammar Khlef</p>
              </div>
            </div>
            
            {/* Status indicators */}
            <div className="flex items-center gap-3">
              {/* Online status */}
              <div className={`flex items-center gap-1 text-xs ${isOnline ? 'text-green-600' : 'text-red-600'}`}>
                {isOnline ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
                <span>{isOnline ? 'متصل' : 'غير متصل'}</span>
              </div>
              
              {/* Error indicator */}
              {error && (
                <div className="flex items-center gap-1 text-xs text-red-600">
                  <AlertCircle className="w-4 h-4" />
                  <span>خطأ</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Chat Interface */}
        <div className="flex-1">
          {currentConversationId ? (
            <ChatInterface
              conversation={currentConversation}
              onSendMessage={handleSendMessage}
              isLoading={isLoading}
            />
          ) : (
            <div className="h-full flex items-center justify-center">
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-orange-400 to-orange-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-white font-bold text-2xl">👟</span>
                </div>
                <h2 className="text-xl font-semibold text-gray-800 mb-2">مرحباً بك</h2>
                <p className="text-gray-600 mb-4">ابدأ محادثة جديدة مع المساعد الذكي</p>
                <button
                  onClick={handleNewConversation}
                  className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                >
                  إنشاء محادثة جديدة
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <Toaster />
    </div>
  );
}

export default App;