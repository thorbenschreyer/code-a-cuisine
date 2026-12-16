import { Ingredient } from "./ingredient";

export interface InformationGenerateRecipe {
  id: string;
  ingredients: Ingredient[];
  cooks: 1 | 2 | 3 | 4;
  portions: number;
  cookingTime: string;
  cuisine: string;
  diet: 'Vegetarian' | 'Vegan' | 'Keto' | 'No Preferences' ;
}
