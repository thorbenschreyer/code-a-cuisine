import { Injectable, signal } from '@angular/core';
import { Ingredient } from '../interfaces/ingredient';

@Injectable({
  providedIn: 'root',
})
export class RecipeGenerationService {

  // ==================================================
  // INGREDIENT DATA
  // ==================================================

  /**
   * Stores all ingredients throughout the recipe
   * generation process.
   */
  ingredients = signal<Ingredient[]>([]);

}