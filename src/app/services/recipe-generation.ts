import { Injectable, signal } from '@angular/core';
import { Ingredient } from '../interfaces/ingredient';
import { single } from 'rxjs';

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
  persons = signal<number>(2);
  portions = signal<number>(1);
  cookingTime = signal<string>('Medium');
  cuisine = signal<string>('German');
  diet = signal<string>('No Preferences');
}
