import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { CuisineType, FitnessGoal, Dish, MenuResponse } from "../types";

// Initialize the Gemini AI client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Identifies ingredients from a fridge photo.
 */
export const identifyIngredientsFromImage = async (base64Image: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg', 
              data: base64Image,
            },
          },
          {
            text: "Identify the main food ingredients visible in this fridge/pantry photo. Return them as a comma-separated list in Simplified Chinese (简体中文). Ignore non-food items.",
          },
        ],
      },
    });
    return response.text || "";
  } catch (error) {
    console.error("Error identifying ingredients:", error);
    throw new Error("Failed to analyze image.");
  }
};

/**
 * Generates a fitness menu based on ingredients, cuisine, goal and allergies.
 */
export const generateMenu = async (
  ingredients: string, 
  cuisine: CuisineType, 
  goal: FitnessGoal, 
  allergies: string
): Promise<MenuResponse> => {
  try {
    const prompt = `
      You are an expert fitness chef and nutritionist.
      
      User Profile:
      - Available Ingredients: ${ingredients}
      - Preferred Cuisine: ${cuisine}
      - Fitness Goal: ${goal}
      - Allergies/Restrictions: ${allergies || "None"}
      
      Task:
      Suggest exactly 3 distinct, healthy dishes that are optimized for the user's fitness goal.
      The output MUST be in Simplified Chinese (简体中文).
      
      Requirements:
      1. Recipes must prioritize the fitness goal.
      2. Strictly exclude any ingredients listed in allergies.
      3. Assume basic pantry staples (oil, salt, etc.) are available.
      4. Provide a "Classic Line" (经典台词) from a famous Movie or Novel in Chinese at the end, along with its source.
      
      For each dish provide:
      - Name
      - Appetizing description
      - Estimated macros (Protein, Carbs, Fat) and Calories
      - A brief Chef's hint
      - Full List of Ingredients (including quantities if possible)
      - Step-by-step Cooking Instructions
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            dishes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  description: { type: Type.STRING },
                  macros: {
                    type: Type.OBJECT,
                    properties: {
                      protein: { type: Type.STRING },
                      carbs: { type: Type.STRING },
                      fat: { type: Type.STRING },
                      calories: { type: Type.NUMBER },
                    }
                  },
                  recipeHint: { type: Type.STRING },
                  ingredients: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "List of ingredients with rough quantities"
                  },
                  instructions: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Step by step cooking guide"
                  }
                }
              }
            },
            quote: { 
                type: Type.STRING,
                description: "A famous line from a movie or novel in Chinese"
            },
            quoteSource: {
                type: Type.STRING,
                description: "The title of the movie or book the quote is from"
            }
          }
        }
      }
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("No data returned from API");
    
    const parsed = JSON.parse(jsonText);
    return parsed as MenuResponse;

  } catch (error) {
    console.error("Error generating menu:", error);
    throw new Error("Failed to generate menu recommendations.");
  }
};

/**
 * Generates a visual representation of a dish.
 */
export const generateDishImage = async (dishName: string, description: string): Promise<string | undefined> => {
  try {
    const prompt = `Professional food photography of ${dishName}. ${description}. High resolution, delicious, studio lighting, 4k, appetizing, fitness meal styling. View from 45 degree angle.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image', 
      contents: prompt,
    });

    // Extract image from response parts
    if (response.candidates && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
      }
    }
    return undefined;
  } catch (error) {
    console.error(`Error generating image for ${dishName}:`, error);
    return undefined;
  }
};
