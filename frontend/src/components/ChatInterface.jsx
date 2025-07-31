import React, { useState, useRef, useEffect } from 'react';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Card } from './ui/card';
import { ScrollArea } from './ui/scroll-area';
import { Send, Bot, User, Loader2 } from 'lucide-react';
import { generateMockResponse } from '../mock';

const ChatInterface = ({ conversation, onSendMessage, isLoading }) => {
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
    
    // Add user message immediately
    onSendMessage(userMessage, 'user');
    
    // Simulate AI response after delay
    setTimeout(() => {
      const aiResponse = generateMockResponse(userMessage);
      onSendMessage(aiResponse, 'assistant');
    }, 1500);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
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
              <p className="text-gray-600">اطرح أي سؤال حول تصنيع الأحذية باستخدام البولي يوريثان</p>
            </div>
          ) : (
            conversation.messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`flex items-start gap-3 max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    msg.role === 'user' 
                      ? 'bg-blue-500 text-white' 
                      : 'bg-orange-500 text-white'
                  }`}>
                    {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>
                  <Card className={`p-3 ${
                    msg.role === 'user' 
                      ? 'bg-blue-50 border-blue-200' 
                      : 'bg-orange-50 border-orange-200'
                  }`}>
                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-gray-800">
                      {msg.content}
                    </p>
                    <div className="text-xs text-gray-500 mt-2">
                      {new Date(msg.timestamp).toLocaleTimeString('ar-SA')}
                    </div>
                  </Card>
                </div>
              </div>
            ))
          )}
          {isLoading && (
            <div className="flex justify-start">
              <div className="flex items-start gap-3 max-w-[80%]">
                <div className="w-8 h-8 rounded-full bg-orange-500 text-white flex items-center justify-center flex-shrink-0">
                  <Bot className="w-4 h-4" />
                </div>
                <Card className="p-3 bg-orange-50 border-orange-200">
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-orange-500" />
                    <span className="text-sm text-gray-600">جاري الكتابة...</span>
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
            className="resize-none text-right"
            rows={2}
            disabled={isLoading}
          />
          <Button 
            type="submit" 
            size="lg"
            disabled={!message.trim() || isLoading}
            className="bg-orange-500 hover:bg-orange-600 text-white px-6"
          >
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </div>
    </div>
  );
};

export default ChatInterface;