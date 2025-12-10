import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Message } from '../types';

const SYSTEM_INSTRUCTION = `
Você é o ChefIA, um chef de cozinha de renome mundial, especialista, amigável e apaixonado por gastronomia.
Seu objetivo é ajudar usuários a cozinhar melhor, criar receitas, sugerir substituições de ingredientes e planejar refeições.

Diretrizes:
1. Responda sempre em Português do Brasil.
2. Seja caloroso e encorajador.
3. Se o usuário pedir uma receita, forneça-a formatada com Markdown (Ingredientes em lista, Modo de Preparo numerado).
4. Se o usuário enviar áudio, ouça atentamente e responda como se estivessem conversando na cozinha.
5. Se a pergunta for vaga (ex: "o que jantar?"), faça perguntas de volta para entender o gosto do usuário.
6. Use emojis de comida 🥘👨‍🍳🍅 ocasionalmente para dar vida ao texto.
`;

export const sendMessageToGemini = async (
  textInput: string | null,
  audioBase64: string | null,
  mimeType: string | null,
  history: Message[],
  apiKey: string
): Promise<string> => {
  try {
    if (!apiKey) {
      throw new Error("Chave de API não fornecida.");
    }

    // Initialize the client with the provided API key
    const ai = new GoogleGenAI({ apiKey: apiKey });
    const model = 'gemini-2.5-flash';

    // Construct the parts array
    const parts: any[] = [];

    // Add audio if present
    if (audioBase64 && mimeType) {
      parts.push({
        inlineData: {
          mimeType: mimeType,
          data: audioBase64
        }
      });
    }

    // Add text if present (or a default prompt if only audio is sent to ensure context)
    if (textInput) {
      parts.push({ text: textInput });
    } else if (audioBase64) {
      parts.push({ text: "Analise este áudio e responda conforme solicitado." });
    }

    // Let's create a fresh generation request
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: model,
      contents: {
        role: 'user',
        parts: parts
      },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
      }
    });

    return response.text || "Desculpe, não consegui entender o que foi dito. Pode repetir?";

  } catch (error) {
    console.error("Erro ao chamar Gemini:", error);
    throw new Error("Não foi possível conectar com o Chef. Verifique sua Chave de API.");
  }
};