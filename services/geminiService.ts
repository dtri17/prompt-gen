

import { GoogleGenAI } from "@google/genai";
import type { ProductImage, UserSelections } from '../types.ts';
import { ORCHESTRATOR_PROMPT, STEP_0_PROMPT, STEP_1_PROMPT, STEP_1_REGENERATE_PROMPT, STEP_2_PROMPT, STEP_3_PROMPT } from './prompts';
import { getRandomApiKey } from './apiKeyManager';

const fileToGenerativePart = (image: ProductImage) => {
  return {
    inlineData: {
      data: image.base64,
      mimeType: image.type,
    },
  };
};

// FIX: Aligned `contents` payload with Gemini API guidelines for both text and multimodal prompts.
const callGemini = async (prompt: string, images: ProductImage[] = []) => {
  try {
    // Sử dụng random API key từ pool
    const apiKey = getRandomApiKey();
    if (!apiKey) {
      throw new Error("No API keys found. Please set GEMINI_API_KEY or GEMINI_API_KEY_1 to GEMINI_API_KEY_10 in environment variables");
    }
    const ai = new GoogleGenAI({ apiKey });

    const imageParts = images.map(fileToGenerativePart);
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: images.length > 0 ? { parts: [...imageParts, { text: prompt }] } : prompt
    });
    return response.text;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    return "Sorry, I encountered an error. Please try again. " + (error as Error).message;
  }
};

export const getInitialGreeting = async () => {
    return callGemini(`You are the Orchestrator. Your first message is to greet the user and ask for input. Use this as your guide: ${ORCHESTRATOR_PROMPT}`);
};

export const runStep0_ValidateInput = async (images: ProductImage[], description: string) => {
    const prompt = `
        System Prompt for this step: ${STEP_0_PROMPT}
        ---
        User description: "${description}"
        Number of images provided: ${images.length}
        ---
        Please execute your role as Input Validator based on the user's input.
    `;
    return callGemini(prompt, images);
};

export const runStep1_Analysis = async (images: ProductImage[], validatedData: string) => {
    const prompt = `
        System Prompt for this step: ${STEP_1_PROMPT}
        ---
        Validated data from previous step:
        ${validatedData}
        ---
        Please execute your role as Analyst.
    `;
    return callGemini(prompt, images);
};

export const runStep1_RegenerateAnalysis = async (previousJson: string, nextSceneSuggestion: string) => {
    const prompt = `
        System Prompt for this step: ${STEP_1_REGENERATE_PROMPT
            .replace('{previousJson}', previousJson)
            .replace('{nextSceneSuggestion}', nextSceneSuggestion)
        }
        ---
        Please execute your role as Analyst for the next scene.
    `;
    return callGemini(prompt);
};


export const runStep2_GenerateJson = async (rawAnalysisFromStep1: string, selections: UserSelections) => {
    const prompt = `
        System Prompt for this step: ${STEP_2_PROMPT
            .replace('{analysisText}', rawAnalysisFromStep1)
            .replace('{action}', selections.action)
            .replace('{expression}', selections.expression)
            .replace('{camera}', selections.camera)
            .replace('{environment}', selections.environment)
        }
        ---
        Please execute your role as JSON Generator.
    `;
    return callGemini(prompt);
};

export const runStep3_GenerateVideoScenario = async (images: ProductImage[], jsonData: string) => {
    const prompt = `
        System Prompt for this step: ${STEP_3_PROMPT}
        ---
        Final JSON from previous step:
        ${jsonData}
        ---
        Please execute your role as Video Scene Generator.
    `;
    return callGemini(prompt, images);
};