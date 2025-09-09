import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = "AIzaSyCDU3pz0ghLR0JA0aN_TOohbyVNgvL3Hig";

export const genAI = new GoogleGenerativeAI(API_KEY);

export async function generateExplanation(topic: string): Promise<string[]> {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    
    const prompt = `Break down the topic "${topic}" into exactly 5 detailed parts for educational purposes. 
    Each part should be a comprehensive explanation that can be understood by a student. 
    Return the response as a JSON array with 5 strings, each containing one part of the explanation.
    Make each part substantial and educational.`;
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Try to parse as JSON array
    try {
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed) && parsed.length === 5) {
        return parsed;
      }
    } catch {
      // If JSON parsing fails, split by numbered points
      const parts = text.split(/\d+\.|\n\n/).filter(part => part.trim().length > 50);
      return parts.slice(0, 5).map(part => part.trim());
    }
    
    // Fallback: create 5 generic parts
    return [
      `Introduction to ${topic}`,
      `Key concepts and definitions in ${topic}`,
      `Important principles of ${topic}`,
      `Practical applications of ${topic}`,
      `Summary and conclusions about ${topic}`
    ];
  } catch (error) {
    console.error("Error generating explanation:", error);
    return [
      `Introduction to ${topic}`,
      `Key concepts and definitions in ${topic}`,
      `Important principles of ${topic}`,
      `Practical applications of ${topic}`,
      `Summary and conclusions about ${topic}`
    ];
  }
}

export async function generateDetailedExplanation(topic: string, part: string): Promise<string> {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    
    const prompt = `Provide a detailed, clear explanation about "${part}" as it relates to "${topic}".
    Make it educational, easy to understand, and comprehensive. This will be read aloud to a student.
    Keep it engaging but informative, around 200-300 words.`;
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Error generating detailed explanation:", error);
    return `Here's an explanation about ${part} in the context of ${topic}. This is a comprehensive overview that covers the essential concepts you need to understand.`;
  }
}

export async function handleDoubt(question: string): Promise<string> {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    
    const prompt = `Answer this student's question clearly and helpfully: "${question}"
    Provide a comprehensive but easy-to-understand answer that addresses their doubt.
    Be encouraging and educational in your response.`;
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Error handling doubt:", error);
    return "I understand your question. Let me help you with that. This is an important concept that many students find challenging, and I'm here to guide you through it step by step.";
  }
}