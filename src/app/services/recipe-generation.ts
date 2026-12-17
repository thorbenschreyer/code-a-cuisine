import { inject, Injectable, signal } from '@angular/core';
0;
import { Ingredient } from '../interfaces/ingredient';
import { HttpClient } from '@angular/common/http';
import { InformationGenerateRecipe } from '../interfaces/information-generate-recipe';
import { Recipe, RecipeGenerationResponse } from '../interfaces/recipe.interface';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class RecipeGenerationService {
  // ==================================================
  // HTTP CLIENT & WEBHOOK
  // ==================================================

  private router = inject(Router);
  private http = inject(HttpClient);
  private webhookURL =
    'https://n8n.tas-development.de/webhook-test/7d5ac13a-6023-4228-aa03-98f81bf37c1a';
  generatedRecipes = signal<Recipe[]>([]);

  // ==================================================
  // INGREDIENT DATA
  // ==================================================

  /**
   * Stores all ingredients throughout the recipe
   * generation process.
   */
  ingredients = signal<Ingredient[]>([]);
  cooks = signal<1 | 2 | 3>(2);
  portions = signal<number>(1);
  cookingTime = signal<string>('Medium');
  cuisine = signal<string>('German');
  diet = signal<'Vegetarian' | 'Vegan' | 'Keto' | 'No Preferences'>('No Preferences');
  isGenerating = signal<boolean>(false);
  errorMessage = signal<string | null>(null);

  generateRecipe(recipeRequest: InformationGenerateRecipe) {
    return this.http.post<RecipeGenerationResponse>(this.webhookURL, recipeRequest);
  }

  showCookbookRecipe(id: string) {
    this.router.navigate(['/recipe-view', id], {
      queryParams: { from: 'cookbook' },
    });
  }


  
  showGeneratedRecipe(id: string) {
    this.router.navigate(['/recipe-view', id], {
      queryParams: { from: 'results' },
    });
  }
}