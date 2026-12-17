/**
 * Defines the data structure of an ingredient provided by the user.
 *
 * Contains a unique identifier, the ingredient name, its quantity,
 * and the corresponding measurement unit.
 *
 * Used for ingredient management and recipe generation requests.
 */
export interface Ingredient {
  /** Unique identifier used to identify, edit, and remove the ingredient. */
  id: string;

  /** Name of the ingredient provided by the user. */
  ingredient: string;

  /** Numeric quantity of the ingredient in the specified measurement unit. */
  amount: number;

  /** Measurement unit of the ingredient, such as g, pcs., or ml. */
  unit: string;
}
