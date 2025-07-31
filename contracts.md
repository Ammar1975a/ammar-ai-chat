# عقود التكامل - مساعد تصنيع الأحذية الذكي

## 🔗 API Contracts

### 1. المحادثات (Conversations)

**GET /api/conversations**
```json
Response: [
  {
    "id": "conv-123",
    "title": "أنواع البولي يوريثان", 
    "created_at": "2025-01-20T10:30:00Z",
    "updated_at": "2025-01-20T10:35:00Z",
    "message_count": 4
  }
]
```

**POST /api/conversations**
```json
Request: { "title": "محادثة جديدة" }
Response: { "id": "conv-123", "title": "محادثة جديدة", "created_at": "...", "messages": [] }
```

### 2. الرسائل (Messages)

**GET /api/conversations/{conversation_id}/messages**
```json
Response: [
  {
    "id": "msg-123",
    "conversation_id": "conv-123", 
    "role": "user|assistant",
    "content": "نص الرسالة",
    "timestamp": "2025-01-20T10:30:00Z",
    "context_suggestions": ["سؤال متابعة 1", "سؤال متابعة 2"]
  }
]
```

**POST /api/conversations/{conversation_id}/messages**
```json
Request: { 
  "content": "ما هي أفضل درجة حرارة؟",
  "role": "user" 
}
Response: {
  "id": "msg-123",
  "content": "نص الرد من AI",
  "role": "assistant", 
  "timestamp": "...",
  "context_suggestions": ["هل تريد معرفة المزيد؟", "ما نوع الحذاء؟"],
  "processing_time": 1.5
}
```

### 3. اقتراحات السياق (Context Suggestions)
```json
Response: {
  "suggestions": [
    "ما هي المشاكل الشائعة في هذه العملية؟",
    "كيف يمكن تحسين جودة المنتج؟", 
    "ما هي البدائل المتاحة؟"
  ]
}
```

## 📊 Database Models

### Conversation Model
```python
{
  "_id": ObjectId,
  "title": str,
  "created_at": datetime,
  "updated_at": datetime,
  "message_count": int,
  "last_message_preview": str
}
```

### Message Model  
```python
{
  "_id": ObjectId,
  "conversation_id": str,
  "role": "user" | "assistant",
  "content": str,
  "timestamp": datetime,
  "context_suggestions": List[str],
  "processing_time": float,
  "token_usage": int
}
```

## 🔄 Integration Plan

### Frontend Changes Required:
1. **استبدال mock.js**: إزالة البيانات الوهمية واستخدام API calls
2. **إضافة axios calls**: في ChatInterface و ConversationHistory  
3. **إدارة الحالة**: Loading states للرسائل والمحادثات
4. **اقتراحات السياق**: عرض الأسئلة المقترحة تحت كل رد
5. **إحصائيات**: عرض وقت المعالجة وعدد الكلمات

### Backend Implementation:
1. **OpenAI Integration**: استخدام gpt-4 مع system prompt متخصص
2. **Context Analysis**: تحليل المحادثة لاقتراح أسئلة ذكية
3. **Performance Optimization**: Streaming responses للسرعة
4. **Database Operations**: حفظ واسترجاع المحادثات
5. **Error Handling**: معالجة أخطاء API والشبكة

## 🚀 Performance Features

### 1. Streaming Responses
- إرسال الرد تدريجياً أثناء الكتابة
- تحديث الواجهة في الوقت الفعلي

### 2. Context-Aware Suggestions  
- تحليل موضوع المحادثة
- اقتراح أسئلة متقدمة ومفيدة
- ربط المواضيع المترابطة

### 3. Smart Caching
- حفظ الردود المتشابهة
- تقليل استخدام OpenAI API
- تسريع الاستجابة

## 📝 System Prompt Enhancement
```
أنت مساعد خبير في تصنيع الأحذية، متخصص في:
- البولي يوريثان وخصائصه
- تقنيات التصنيع الحديثة  
- مراقبة الجودة وحل المشاكل
- الابتكار والتطوير

قواعد الرد:
1. اقترح 2-3 أسئلة متابعة ذكية
2. استخدم أمثلة عملية ورقم
3. اربط الإجابة بالسياق السابق
4. قدم حلول قابلة للتطبيق
5. استخدم اللغة العربية الفصحى البسيطة
```