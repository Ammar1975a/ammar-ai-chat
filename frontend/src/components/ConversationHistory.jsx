import React from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { ScrollArea } from './ui/scroll-area';
import { MessageSquare, Plus, Clock, Trash2 } from 'lucide-react';

const ConversationHistory = ({ 
  conversations, 
  currentConversationId, 
  onSelectConversation, 
  onNewConversation,
  onDeleteConversation,
  isLoading
}) => {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now - date) / (1000 * 60 * 60);
    
    if (diffInHours < 1) {
      return 'الآن';
    } else if (diffInHours < 24) {
      return `منذ ${Math.floor(diffInHours)} ساعة`;
    } else if (diffInHours < 48) {
      return 'أمس';
    } else {
      return date.toLocaleDateString('ar-SA', { 
        month: 'short', 
        day: 'numeric' 
      });
    }
  };

  const handleDeleteClick = (e, conversationId) => {
    e.stopPropagation(); // Prevent conversation selection
    if (window.confirm('هل أنت متأكد من حذف هذه المحادثة؟')) {
      onDeleteConversation(conversationId);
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
            disabled={isLoading}
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>
        
        {/* Stats */}
        {conversations.length > 0 && (
          <div className="text-xs text-gray-500 text-center">
            {conversations.length} محادثة محفوظة
          </div>
        )}
      </div>

      {/* Conversations List */}
      <ScrollArea className="flex-1">
        <div className="p-2">
          {conversations.length === 0 ? (
            <div className="text-center py-8">
              <MessageSquare className="w-12 h-12 mx-auto mb-3 text-gray-400" />
              <p className="text-gray-500 text-sm">لا توجد محادثات بعد</p>
              <p className="text-gray-400 text-xs mt-1">ابدأ محادثة جديدة مع المساعد الذكي</p>
            </div>
          ) : (
            <div className="space-y-2">
              {conversations.map((conv) => (
                <Card 
                  key={conv.id}
                  className={`p-3 cursor-pointer transition-all hover:shadow-md group relative ${
                    currentConversationId === conv.id 
                      ? 'border-orange-200 bg-orange-50 shadow-sm' 
                      : 'hover:bg-white hover:border-gray-300'
                  }`}
                  onClick={() => onSelectConversation(conv.id)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0 ml-8">
                      <h3 className="font-medium text-sm text-gray-800 truncate">
                        {conv.title}
                      </h3>
                      <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                        {conv.last_message_preview || 'محادثة جديدة'}
                      </p>
                      
                      {/* Message count and time */}
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center gap-1 text-xs text-gray-400">
                          <Clock className="w-3 h-3" />
                          {formatDate(conv.updated_at || conv.created_at)}
                        </div>
                        
                        {conv.message_count > 0 && (
                          <div className="text-xs text-gray-400">
                            {conv.message_count} رسالة
                          </div>
                        )}
                      </div>
                    </div>
                    
                    {/* Delete button */}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="opacity-0 group-hover:opacity-100 transition-opacity absolute top-2 left-2 h-6 w-6 p-0 hover:bg-red-100 hover:text-red-600"
                      onClick={(e) => handleDeleteClick(e, conv.id)}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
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
          <p className="text-xs text-gray-500 mt-1">مدعوم بالذكاء الاصطناعي GPT-4</p>
          <div className="text-xs text-gray-400 mt-2">
            متخصص في البولي يوريثان والتقنيات الحديثة
          </div>
          <div className="text-xs text-orange-600 font-medium mt-2 border-t pt-2">
            تطوير: Ammar Khlef
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConversationHistory;