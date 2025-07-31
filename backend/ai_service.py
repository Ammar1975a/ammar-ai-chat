import openai
import os
import time
from typing import List, Tuple
from .models import Message

class AIService:
    def __init__(self):
        openai.api_key = os.environ.get('OPENAI_API_KEY')
        self.model = os.environ.get('OPENAI_MODEL', 'gpt-4')
        
        self.system_prompt = """أنت مساعد خبير في تصنيع الأحذية، متخصص في البولي يوريثان والتقنيات الحديثة.

خبراتك تشمل:
- أنواع البولي يوريثان وخصائصها الفيزيائية والكيميائية
- تقنيات التصنيع: الحقن، التشكيل، المعالجة الحرارية
- مراقبة الجودة وحل المشاكل التقنية
- الابتكار والتطوير في صناعة الأحذية
- معايير السلامة والبيئة

قواعد الرد:
1. استخدم اللغة العربية الفصحى البسيطة
2. قدم معلومات دقيقة ومفصلة مع أرقام وقياسات
3. اربط الإجابة بالسياق السابق في المحادثة
4. قدم حلول عملية قابلة للتطبيق
5. اقترح 2-3 أسئلة متابعة ذكية في نهاية كل رد
6. استخدم أمثلة من الواقع العملي

تذكر: أنت لا تجيب فقط، بل تقود المحادثة نحو تعلم أعمق."""

    def generate_context_suggestions(self, conversation_messages: List[Message], current_response: str) -> List[str]:
        """Generate intelligent follow-up questions based on conversation context"""
        
        # Extract key topics from recent messages
        recent_content = ""
        for msg in conversation_messages[-3:]:  # Last 3 messages for context
            recent_content += f"{msg.role}: {msg.content}\n"
        
        suggestion_prompt = f"""بناءً على المحادثة التالية عن تصنيع الأحذية:

{recent_content}
مساعد: {current_response}

اقترح 3 أسئلة متابعة ذكية ومفيدة يمكن للمستخدم طرحها. الأسئلة يجب أن تكون:
- مرتبطة بالموضوع الحالي
- تقود لتعلم أعمق
- عملية وقابلة للتطبيق
- متدرجة من البسيط للمعقد

أعطني الأسئلة فقط، كل سؤال في سطر منفصل بدون ترقيم."""

        try:
            response = openai.ChatCompletion.create(
                model="gpt-3.5-turbo",  # Use faster model for suggestions
                messages=[
                    {"role": "system", "content": "أنت مولد أسئلة ذكي لمجال تصنيع الأحذية."},
                    {"role": "user", "content": suggestion_prompt}
                ],
                max_tokens=200,
                temperature=0.7
            )
            
            suggestions_text = response.choices[0].message.content.strip()
            suggestions = [s.strip() for s in suggestions_text.split('\n') if s.strip()]
            return suggestions[:3]  # Return max 3 suggestions
            
        except Exception as e:
            print(f"Error generating suggestions: {e}")
            # Fallback suggestions
            return [
                "هل يمكنك توضيح المزيد من التفاصيل التقنية؟",
                "ما هي أفضل الممارسات في هذا المجال؟",
                "كيف يمكن تجنب المشاكل الشائعة؟"
            ]

    async def generate_response(self, conversation_messages: List[Message]) -> Tuple[str, List[str], float, int]:
        """Generate AI response with context suggestions"""
        start_time = time.time()
        
        # Prepare conversation history for OpenAI
        messages = [{"role": "system", "content": self.system_prompt}]
        
        # Add conversation history (limit to last 10 messages for context)
        for msg in conversation_messages[-10:]:
            messages.append({
                "role": msg.role,
                "content": msg.content
            })
        
        try:
            response = openai.ChatCompletion.create(
                model=self.model,
                messages=messages,
                max_tokens=1000,
                temperature=0.8,
                presence_penalty=0.1,
                frequency_penalty=0.1
            )
            
            ai_response = response.choices[0].message.content.strip()
            token_usage = response.usage.total_tokens
            processing_time = time.time() - start_time
            
            # Generate context suggestions
            suggestions = self.generate_context_suggestions(conversation_messages, ai_response)
            
            return ai_response, suggestions, processing_time, token_usage
            
        except Exception as e:
            print(f"OpenAI API Error: {e}")
            # Fallback response
            fallback_response = "عذراً، حدث خطأ تقني. يرجى المحاولة مرة أخرى. في هذه الأثناء، هل يمكنك إعادة صياغة سؤالك بشكل أكثر تفصيلاً؟"
            fallback_suggestions = [
                "هل يمكنك توضيح السؤال أكثر؟",
                "ما هو نوع المشكلة التي تواجهها؟",
                "هل تحتاج معلومات تقنية محددة؟"
            ]
            processing_time = time.time() - start_time
            return fallback_response, fallback_suggestions, processing_time, 0