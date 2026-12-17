import { Ingredient } from './ingredient';

/**
 * Defines the data structure required for a recipe generation request.
 *
 * Combines the ingredients provided by the user with the selected
 * cooking preferences, including the number of cooks, portions,
 * cooking time, cuisine, and dietary preference.
 *
 * Used to transfer recipe generation data to the backend.
 */
export interface InformationGenerateRecipe {
  /** Unique identifier of the recipe generation request. */
  id: string;

  /** List of ingredients provided by the user for recipe generation. */
  ingredients: Ingredient[];

  /** Number of cooks available to prepare the recipe. */
  cooks: 1 | 2 | 3 | 4;

  /** Number of portions to be prepared. */
  portions: number;

  /** Selected cooking time category for the generated recipes. */
  cookingTime: string;

  /** Selected cuisine for the generated recipes. */
  cuisine: string;

  /** Selected dietary preference or restriction for recipe generation. */
  diet: 'Vegetarian' | 'Vegan' | 'Keto' | 'No Preferences';
}
