import React from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';
import { MessageSquare, Plus, Clock } from 'lucide-react';

const ConversationHistory = ({ 
  conversations, 
  currentConversationId, 
  onSelectConversation, 
  onNewConversation 
}) => {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now - date) / (1000 * 60 * 60);
    
    if (diffInHours < 24) {
      return date.toLocaleTimeString('ar-SA', { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    } else {
      return date.toLocaleDateString('ar-SA', { 
        month: 'short', 
        day: 'numeric' 
      });
    }
  };

  return (
    <div className="w-80 border-l bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b bg-white">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-800 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-orange-500" />
            المحادثات
          </h2>
          <Button 
            onClick={onNewConversation}
            size="sm"
            className="bg-orange-500 hover:bg-orange-600 text-white"
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Conversations List */}
      <ScrollArea className="flex-1">
        <div className="p-2">
          {conversations.length === 0 ? (
            <div className="text-center py-8">
              <MessageSquare className="w-12 h-12 mx-auto mb-3 text-gray-400" />
              <p className="text-gray-500 text-sm">لا توجد محادثات بعد</p>
              <p className="text-gray-400 text-xs mt-1">ابدأ محادثة جديدة</p>
            </div>
          ) : (
            <div className="space-y-2">
              {conversations.map((conv) => (
                <Card 
                  key={conv.id}
                  className={`p-3 cursor-pointer transition-all hover:shadow-md ${
                    currentConversationId === conv.id 
                      ? 'border-orange-200 bg-orange-50' 
                      : 'hover:bg-white'
                  }`}
                  onClick={() => onSelectConversation(conv.id)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-sm text-gray-800 truncate">
                        {conv.title}
                      </h3>
                      <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                        {conv.messages?.[conv.messages.length - 1]?.content || 'محادثة جديدة'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 mt-2 text-xs text-gray-400">
                    <Clock className="w-3 h-3" />
                    {formatDate(conv.createdAt)}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Footer Info */}
      <div className="p-4 border-t bg-white">
        <div className="text-center">
          <div className="w-12 h-12 mx-auto mb-2 bg-gradient-to-br from-orange-400 to-orange-600 rounded-full flex items-center justify-center">
            <span className="text-white font-bold text-lg">👟</span>
          </div>
          <h4 className="font-semibold text-gray-800 text-sm">مساعد تصنيع الأحذية</h4>
          <p className="text-xs text-gray-500 mt-1">مدعوم بالذكاء الاصطناعي</p>
        </div>
      </div>
    </div>
  );
};

export default ConversationHistory;