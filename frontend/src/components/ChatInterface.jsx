import React, { useState, useRef, useEffect } from 'react';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Card } from './ui/card';
import { ScrollArea } from './ui/scroll-area';
import { Send, Bot, User, Loader2, Clock, MessageSquare } from 'lucide-react';
import ContextSuggestions from './ContextSuggestions';

const ChatInterface = ({ conversation, onSendMessage, isLoading, onSuggestionClick }) => {
  const [message, setMessage] = useState('');
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [conversation?.messages]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim() || isLoading) return;

    const userMessage = message.trim();
    setMessage('');
    
    // Send message to parent component
    await onSendMessage(userMessage);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    if (!isLoading) {
      setMessage(suggestion);
      textareaRef.current?.focus();
    }
  };

  const formatProcessingTime = (time) => {
    if (!time) return '';
    return `${time.toFixed(1)}ث`;
  };

  return (
    <div className="flex flex-col h-full">
      {/* Messages Area */}
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {!conversation?.messages?.length ? (
            <div className="text-center py-12">
              <Bot className="w-16 h-16 mx-auto mb-4 text-orange-500" />
              <h3 className="text-lg font-semibold text-gray-800 mb-2">مرحباً بك في مساعد تصنيع الأحذية</h3>
              <p className="text-gray-600 mb-4">اطرح أي سؤال حول تصنيع الأحذية باستخدام البولي يوريثان</p>
              
              {/* Sample questions */}
              <div className="max-w-md mx-auto space-y-2">
                <p className="text-sm text-gray-500 mb-3">أمثلة على الأسئلة:</p>
                {[
                  "ما هي أفضل درجة حرارة لتشكيل البولي يوريثان؟",
                  "كيف أتجنب فقاعات الهواء في النعال؟",
                  "ما هي خطوات مراقبة الجودة في الإنتاج؟"
                ].map((sample, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    className="w-full text-xs h-auto p-2 text-gray-600 hover:text-orange-600 hover:border-orange-300"
                    onClick={() => handleSuggestionClick(sample)}
                  >
                    {sample}
                  </Button>
                ))}
              </div>
            </div>
          ) : (
            conversation.messages.map((msg, index) => (
              <div key={msg.id || index}>
                <div className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`flex items-start gap-3 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                      msg.role === 'user' 
                        ? 'bg-blue-500 text-white' 
                        : 'bg-orange-500 text-white'
                    }`}>
                      {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                    </div>
                    <Card className={`p-4 ${
                      msg.role === 'user' 
                        ? 'bg-blue-50 border-blue-200' 
                        : 'bg-orange-50 border-orange-200'
                    }`}>
                      <p className="whitespace-pre-wrap text-sm leading-relaxed text-gray-800">
                        {msg.content}
                      </p>
                      <div className="flex items-center justify-between mt-3 text-xs text-gray-500">
                        <span>{new Date(msg.timestamp).toLocaleTimeString('ar-SA')}</span>
                        {msg.processing_time && (
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{formatProcessingTime(msg.processing_time)}</span>
                          </div>
                        )}
                      </div>
                    </Card>
                  </div>
                </div>
                
                {/* Context Suggestions for AI messages */}
                {msg.role === 'assistant' && msg.context_suggestions && msg.context_suggestions.length > 0 && (
                  <div className="mr-11 mt-2">
                    <ContextSuggestions
                      suggestions={msg.context_suggestions}
                      onSuggestionClick={handleSuggestionClick}
                      isLoading={isLoading}
                    />
                  </div>
                )}
              </div>
            ))
          )}
          
          {isLoading && (
            <div className="flex justify-start">
              <div className="flex items-start gap-3 max-w-[85%]">
                <div className="w-8 h-8 rounded-full bg-orange-500 text-white flex items-center justify-center flex-shrink-0">
                  <Bot className="w-4 h-4" />
                </div>
                <Card className="p-4 bg-orange-50 border-orange-200">
                  <div className="flex items-center gap-3">
                    <Loader2 className="w-5 h-5 animate-spin text-orange-500" />
                    <div>
                      <span className="text-sm text-gray-600">المساعد الذكي يفكر...</span>
                      <p className="text-xs text-gray-500 mt-1">يتم تحليل سؤالك وإعداد إجابة شاملة</p>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      {/* Input Area */}
      <div className="border-t bg-white p-4">
        <form onSubmit={handleSubmit} className="flex gap-3">
          <Textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="اكتب سؤالك عن تصنيع الأحذية..."
            className="resize-none text-right min-h-[60px]"
            rows={2}
            disabled={isLoading}
          />
          <Button 
            type="submit" 
            size="lg"
            disabled={!message.trim() || isLoading}
            className="bg-orange-500 hover:bg-orange-600 text-white px-6 self-end"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </form>
        
        {/* Quick Stats */}
        {conversation?.message_count > 0 && (
          <div className="flex items-center justify-center mt-2 text-xs text-gray-500">
            <MessageSquare className="w-3 h-3 ml-1" />
            <span>{conversation.message_count} رسالة في هذه المحادثة</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatInterface;