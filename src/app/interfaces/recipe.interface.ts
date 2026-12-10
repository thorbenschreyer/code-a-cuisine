
// Eine Zutat innerhalb eines Rezepts
export interface RecipeIngredient {
  sourceIngredientId?: string;
  ingredient: string;
  amount: number;
  unit: string;
}


// Nährwertinformationen
export interface RecipeNutrition {
  calories: number;

  protein: number;
  proteinPercentage: number;

  fat: number;
  fatPercentage: number;

  carbs: number;
  carbsPercentage: number;
}


// Ein einzelner Zubereitungsschritt
export interface RecipeDirection {
  step: number;
  title: string;
  description: string;
  cook: 1 | 2 | 3;
  duration: number;
  startMinute: number;
  dependsOn: number[];
}


// Ein vollständiges Rezept
export interface Recipe {
  id: string;
  request_id: string;

  title: string;
  description: string;
  cuisine: string;
  diet: string;

  cooking_time: string;
  total_time: number;
  cooks: 1 | 2 | 3;
  portions: number;

  ingredients: RecipeIngredient[];
  extra_ingredients: RecipeIngredient[];

  nutrition_per_portion: RecipeNutrition;
  nutrition_total: RecipeNutrition;

  directions: RecipeDirection[];

  likes: number;
  is_published: boolean;
  created_at: string;
}


// Antwort unseres n8n-Webhooks
export interface RecipeGenerationResponse {
  success: boolean;
  requestId: string;
  recipes: Recipe[];
}
