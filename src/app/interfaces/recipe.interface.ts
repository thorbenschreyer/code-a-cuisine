/**
 * Defines the data structure of an ingredient used within a recipe.
 *
 * Represents either an ingredient originally provided by the user
 * or an additional ingredient required to prepare the recipe.
 */
export interface RecipeIngredient {
  /**
   * Optional identifier referencing the original user-provided ingredient.
   * May be omitted for additional ingredients.
   */
  sourceIngredientId?: string;

  /** Name of the ingredient. */
  ingredient: string;

  /** Required quantity of the ingredient in the specified measurement unit. */
  amount: number;

  /** Measurement unit of the ingredient, such as g, pcs., or ml. */
  unit: string;
}

/**
 * Defines the estimated nutritional information of a recipe.
 *
 * Contains the energy value and macronutrient quantities,
 * including their percentage contributions to the total energy intake.
 *
 * Can represent nutritional values per portion or for the entire recipe.
 */
export interface RecipeNutrition {
  /** Estimated energy value in kilocalories (kcal). */
  calories: number;

  /** Estimated protein content in grams. */
  protein: number;

  /** Percentage of total energy contributed by protein. */
  proteinPercentage: number;

  /** Estimated fat content in grams. */
  fat: number;

  /** Percentage of total energy contributed by fat. */
  fatPercentage: number;

  /** Estimated carbohydrate content in grams. */
  carbs: number;

  /** Percentage of total energy contributed by carbohydrates. */
  carbsPercentage: number;
}

/**
 * Defines an individual preparation step within a recipe.
 *
 * Contains detailed cooking instructions, the assigned cook,
 * the estimated duration, and scheduling information.
 *
 * Supports coordinated and parallel preparation when multiple
 * cooks are involved in preparing a recipe.
 */
export interface RecipeDirection {
  /** Sequential number identifying the preparation step. */
  step: number;

  /** Short descriptive title of the preparation step. */
  title: string;

  /** Detailed instructions explaining how to complete the preparation step. */
  description: string;

  /** Identifier of the cook assigned to complete the preparation step. */
  cook: 1 | 2 | 3;

  /** Estimated duration of the preparation step in minutes. */
  duration: number;

  /**
   * Scheduled starting time of the preparation step in minutes,
   * relative to the beginning of the recipe preparation.
   */
  startMinute: number;

  /**
   * List of step numbers that must be completed before
   * this preparation step can begin.
   *
   * An empty array indicates that the step has no dependencies.
   */
  dependsOn: number[];
}

/**
 * Defines the complete data structure of a recipe.
 *
 * Contains general recipe information, cooking preferences,
 * ingredients, estimated nutritional values, and preparation steps.
 *
 * Includes publication status, popularity information, and
 * database metadata.
 *
 * The property names correspond to the recipe structure
 * stored in the Supabase database.
 */
export interface Recipe {
  /** Unique identifier of the recipe. */
  id: string;

  /**
   * Unique identifier of the recipe generation request.
   *
   * Associates recipes generated during the same request.
   */
  request_id: string;

  /** Display title of the recipe. */
  title: string;

  /** Description providing an overview of the recipe. */
  description: string;

  /** Cuisine category associated with the recipe. */
  cuisine: string;

  /** Dietary preference or restriction associated with the recipe. */
  diet: string;

  /** Cooking time category, such as Quick, Medium, or Complex. */
  cooking_time: string;

  /**
   * Estimated total preparation and cooking time in minutes.
   *
   * Represents the elapsed time required to complete the recipe,
   * taking parallel preparation steps into account.
   */
  total_time: number;

  /** Number of cooks assigned to prepare the recipe. */
  cooks: 1 | 2 | 3;

  /** Number of portions produced by the recipe. */
  portions: number;

  /** List of user-provided ingredients required to prepare the recipe. */
  ingredients: RecipeIngredient[];

  /**
   * List of additional ingredients required to prepare the recipe
   * that were not originally provided by the user.
   */
  extra_ingredients: RecipeIngredient[];

  /** Estimated nutritional values for a single portion of the recipe. */
  nutrition_per_portion: RecipeNutrition;

  /** Estimated nutritional values for the entire recipe. */
  nutrition_total: RecipeNutrition;

  /**
   * List of preparation steps required to complete the recipe.
   *
   * Includes cooking instructions, cook assignments,
   * estimated durations, and step dependencies.
   */
  directions: RecipeDirection[];

  /** Total number of likes received by the recipe. */
  likes: number;

  /** Indicates whether the recipe is published and publicly available. */
  is_published: boolean;

  /** Timestamp indicating when the recipe was created in the database. */
  created_at: string;
}

/**
 * Defines the response structure returned by the recipe generation webhook.
 *
 * Contains the generation status, the unique request identifier,
 * and the recipes returned by the n8n workflow.
 *
 * Used to transfer generated recipes from the backend
 * to the Angular application.
 */
export interface RecipeGenerationResponse {
  /** Indicates whether the recipe generation request was successful. */
  success: boolean;

  /** Unique identifier of the associated recipe generation request. */
  requestId: string;

  /** List of recipes returned by the recipe generation workflow. */
  recipes: Recipe[];
}
