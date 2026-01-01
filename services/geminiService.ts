import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Question } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Define the response schema for strict JSON output with both types
const examSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    mcqs: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          question: {
            type: Type.STRING,
            description: "The text of the multiple choice question."
          },
          options: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "An array of exactly 4 possible answer options."
          },
          correctAnswer: {
            type: Type.INTEGER,
            description: "The index (0-3) of the correct option in the options array."
          },
          explanation: {
            type: Type.STRING,
            description: "A brief explanation of why the answer is correct."
          }
        },
        required: ["question", "options", "correctAnswer"],
      }
    },
    writing: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          question: {
            type: Type.STRING,
            description: "The text of the short answer/writing question."
          },
          modelAnswer: {
            type: Type.STRING,
            description: "A comprehensive model answer or key points expected for this question."
          }
        },
        required: ["question", "modelAnswer"],
      }
    }
  },
  required: ["mcqs", "writing"]
};

export const generateExam = async (
  fileBase64: string,
  mimeType: string,
  mcqCount: number,
  writingCount: number,
  onProgress: (status: string) => void
): Promise<Question[]> => {
  
  onProgress(`Initializing Gemini...`);

  try {
    const modelId = "gemini-3-flash-preview"; 
    
    const prompt = `
      You are an expert professor and examiner. 
      I have provided a document (a book or study material). 
      
      Your task is to generate a comprehensive exam based on the content of this file.
      
      Exam Configuration:
      - Multiple Choice Questions (MCQs): Generate EXACTLY ${mcqCount} questions.
      - Short Answer/Writing Questions: Generate EXACTLY ${writingCount} questions.
      
      Guidelines:
      1. Cover the entire content of the document evenly.
      2. For MCQs: Provide 4 options, the correct index, and an explanation.
      3. For Writing Questions: Provide a thought-provoking question and a "modelAnswer" containing key points or a sample correct response.
      4. Ensure questions range from basic recall to complex application.
      5. Return the output strictly as a JSON object with 'mcqs' and 'writing' arrays.
    `;

    onProgress("Reading document and generating specific questions...");

    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: fileBase64
            }
          },
          {
            text: prompt
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: examSchema,
      }
    });

    if (!response.text) {
      throw new Error("No data returned from Gemini.");
    }

    const rawData = JSON.parse(response.text);
    
    let allQuestions: Question[] = [];
    let idCounter = 0;

    // Process MCQs
    if (rawData.mcqs && Array.isArray(rawData.mcqs)) {
      const mcqs = rawData.mcqs.map((q: any) => ({
        id: idCounter++,
        type: 'MCQ' as const,
        question: q.question,
        options: q.options,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation || "No explanation provided."
      }));
      allQuestions = [...allQuestions, ...mcqs];
    }

    // Process Writing Questions
    if (rawData.writing && Array.isArray(rawData.writing)) {
      const writingQs = rawData.writing.map((q: any) => ({
        id: idCounter++,
        type: 'WRITING' as const,
        question: q.question,
        modelAnswer: q.modelAnswer
      }));
      allQuestions = [...allQuestions, ...writingQs];
    }

    return allQuestions;

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "Failed to generate exam.");
  }
};
