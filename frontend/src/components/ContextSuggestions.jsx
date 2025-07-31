import React from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { MessageSquarePlus, Lightbulb } from 'lucide-react';

const ContextSuggestions = ({ suggestions, onSuggestionClick, isLoading }) => {
  if (!suggestions || suggestions.length === 0) {
    return null;
  }

  return (
    <Card className="p-4 bg-gradient-to-r from-orange-50 to-yellow-50 border-orange-200 mt-4">
      <div className="flex items-center gap-2 mb-3">
        <Lightbulb className="w-4 h-4 text-orange-500" />
        <h4 className="text-sm font-medium text-orange-800">أسئلة مقترحة للمتابعة</h4>
      </div>
      
      <div className="space-y-2">
        {suggestions.map((suggestion, index) => (
          <Button
            key={index}
            variant="ghost"
            size="sm"
            className="w-full justify-start text-right h-auto p-3 hover:bg-orange-100 hover:text-orange-800 text-gray-700 whitespace-normal text-wrap"
            onClick={() => onSuggestionClick(suggestion)}
            disabled={isLoading}
          >
            <MessageSquarePlus className="w-3 h-3 ml-2 flex-shrink-0" />
            <span className="text-xs leading-relaxed">{suggestion}</span>
          </Button>
        ))}
      </div>
    </Card>
  );
};

export default ContextSuggestions;