import React, { useState, useEffect } from 'react';
import './App.css';
import ChatInterface from './components/ChatInterface';
import ConversationHistory from './components/ConversationHistory';
import { mockConversations } from './mock';
import { Toaster } from './components/ui/toaster';
import { useToast } from './hooks/use-toast';

function App() {
  const [conversations, setConversations] = useState(mockConversations);
  const [currentConversationId, setCurrentConversationId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  // Initialize with first conversation or create new one
  useEffect(() => {
    if (conversations.length > 0 && !currentConversationId) {
      setCurrentConversationId(conversations[0].id);
    }
  }, [conversations, currentConversationId]);

  const getCurrentConversation = () => {
    return conversations.find(conv => conv.id === currentConversationId);
  };

  const generateConversationTitle = (firstMessage) => {
    if (firstMessage.length > 30) {
      return firstMessage.substring(0, 30) + '...';
    }
    return firstMessage;
  };

  const handleSendMessage = (content, role) => {
    const timestamp = new Date().toISOString();
    const messageId = `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const newMessage = {
      id: messageId,
      role,
      content,
      timestamp
    };

    if (role === 'user') {
      setIsLoading(true);
    } else {
      setIsLoading(false);
    }

    setConversations(prev => {
      return prev.map(conv => {
        if (conv.id === currentConversationId) {
          const updatedMessages = [...(conv.messages || []), newMessage];
          
          // Update title if this is the first user message
          let updatedTitle = conv.title;
          if (role === 'user' && (!conv.messages || conv.messages.length === 0)) {
            updatedTitle = generateConversationTitle(content);
          }
          
          return {
            ...conv,
            messages: updatedMessages,
            title: updatedTitle
          };
        }
        return conv;
      });
    });

    if (role === 'assistant') {
      toast({
        title: "تم استلام الرد",
        description: "المساعد الذكي أجاب على سؤالك",
        duration: 2000,
      });
    }
  };

  const handleNewConversation = () => {
    const newConvId = `conv-${Date.now()}`;
    const newConversation = {
      id: newConvId,
      title: 'محادثة جديدة',
      createdAt: new Date().toISOString(),
      messages: []
    };

    setConversations(prev => [newConversation, ...prev]);
    setCurrentConversationId(newConvId);
    
    toast({
      title: "محادثة جديدة",
      description: "تم إنشاء محادثة جديدة بنجاح",
      duration: 2000,
    });
  };

  const handleSelectConversation = (conversationId) => {
    setCurrentConversationId(conversationId);
  };

  return (
    <div className="h-screen flex bg-gray-100" dir="rtl">
      {/* Conversation History Sidebar */}
      <ConversationHistory
        conversations={conversations}
        currentConversationId={currentConversationId}
        onSelectConversation={handleSelectConversation}
        onNewConversation={handleNewConversation}
      />

      {/* Main Chat Interface */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="bg-white border-b px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-orange-600 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-lg">👟</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">مساعد تصنيع الأحذية الذكي</h1>
              <p className="text-sm text-gray-600">متخصص في البولي يوريثان والتقنيات الحديثة</p>
            </div>
          </div>
        </div>

        {/* Chat Interface */}
        <div className="flex-1">
          <ChatInterface
            conversation={getCurrentConversation()}
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
          />
        </div>
      </div>

      <Toaster />
    </div>
  );
}

export default App;