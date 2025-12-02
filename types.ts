export enum CuisineType {
  CHINESE = 'Chinese',
  WESTERN = 'Western',
  JAPANESE = 'Japanese',
}

export enum FitnessGoal {
  MUSCLE_GAIN = 'Muscle Gain',
  FAT_LOSS = 'Fat Loss',
  MAINTENANCE = 'Maintenance',
}

export interface MacroNutrients {
  protein: string;
  carbs: string;
  fat: string;
  calories: number;
}

export interface Dish {
  name: string;
  description: string;
  macros: MacroNutrients;
  recipeHint: string;
  ingredients: string[]; // List of ingredients needed
  instructions: string[]; // Step-by-step cooking instructions
  imageUrl?: string; // Generated dynamically
}

export interface MenuResponse {
  dishes: Dish[];
  quote: string; // Movie or Novel quote
  quoteSource: string; // Source of the quote (Movie/Book title)
}

export type LoadingState = 'idle' | 'analyzing_image' | 'generating_menu' | 'generating_images' | 'completed' | 'error';
