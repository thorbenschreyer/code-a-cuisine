import { inject, Injectable, signal } from '@angular/core';
import { Ingredient } from '../interfaces/ingredient';
import { HttpClient } from '@angular/common/http';
import { InformationGenerateRecipe } from '../interfaces/information-generate-recipe';
import { Recipe, RecipeGenerationResponse } from '../interfaces/recipe.interface';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';

/**
 * Manages the recipe generation process and its shared application state.
 *
 * Stores user-provided ingredients, cooking preferences, generated
 * recipes, loading states, and error messages using Angular signals.
 *
 * Communicates with the n8n backend through an HTTP webhook to
 * request AI-generated recipes based on the selected preferences.
 *
 * Provides navigation to individual recipe details while preserving
 * the navigation source for dynamic back navigation.
 *
 * Available as a singleton service throughout the application.
 */
@Injectable({
  providedIn: 'root',
})
export class RecipeGenerationService {
  /** Angular router used to navigate between application pages. */
  private router = inject(Router);

  /** HTTP client used to communicate with the recipe generation backend. */
  private http = inject(HttpClient);

  /**
   * URL of the n8n webhook responsible for processing recipe generation requests.
   *
   * Currently points to the test webhook endpoint for development purposes.
   */
  private webhookURL =
    'https://n8n.tas-development.de/webhook-test/7d5ac13a-6023-4228-aa03-98f81bf37c1a';

  /**
   * Signal containing the recipes returned by the recipe generation backend.
   *
   * Provides shared access to generated recipes across application components.
   * Initialized with an empty array.
   */
  generatedRecipes = signal<Recipe[]>([]);

  /**
   * Signal containing all ingredients provided by the user.
   *
   * Preserves the ingredient list throughout the recipe generation process
   * and makes it accessible across different application components.
   */
  ingredients = signal<Ingredient[]>([]);

  /**
   * Signal containing the selected number of cooks.
   *
   * Supports between one and three cooks.
   * Defaults to two cooks.
   */
  cooks = signal<1 | 2 | 3>(2);

  /**
   * Signal containing the selected number of portions.
   *
   * Defaults to one portion.
   */
  portions = signal<number>(1);

  /**
   * Signal containing the selected cooking time category.
   *
   * Available categories are Quick, Medium, and Complex.
   * Defaults to Medium.
   */
  cookingTime = signal<string>('Medium');

  /**
   * Signal containing the selected cuisine.
   *
   * Available cuisines are German, Italian, Indian, Japanese,
   * Gourmet, and Fusion.
   *
   * Defaults to German.
   */
  cuisine = signal<string>('German');

  /**
   * Signal containing the selected dietary preference.
   *
   * Supports Vegetarian, Vegan, Keto, and No Preferences.
   * Defaults to No Preferences.
   */
  diet = signal<'Vegetarian' | 'Vegan' | 'Keto' | 'No Preferences'>('No Preferences');

  /**
   * Signal indicating whether a recipe generation request is in progress.
   *
   * Used by application components to control the loading interface
   * and prevent duplicate recipe generation requests.
   *
   * Defaults to false.
   */
  isGenerating = signal<boolean>(false);

  /**
   * Signal containing the current recipe generation error message.
   *
   * Provides shared access to error information for displaying
   * user-friendly error messages across application components.
   *
   * A null value indicates that no error is currently stored.
   */
  errorMessage = signal<string | null>(null);

  /**
   * Submits a recipe generation request to the n8n backend.
   *
   * Sends the user-provided ingredients and selected cooking
   * preferences to the configured webhook using an HTTP POST request.
   *
   * Returns an observable that allows the calling component to
   * handle successful responses and HTTP errors.
   *
   * @param recipeRequest - The complete recipe generation request containing
   * the request identifier, ingredients, and selected cooking preferences.
   * @returns An observable emitting the recipe generation response.
   */
  generateRecipe(recipeRequest: InformationGenerateRecipe): Observable<RecipeGenerationResponse> {
    return this.http.post<RecipeGenerationResponse>(this.webhookURL, recipeRequest);
  }

  /**
   * Navigates to the detailed view of a recipe selected from the cookbook.
   *
   * Passes the recipe identifier as a route parameter and identifies
   * the cookbook as the navigation source through a query parameter.
   *
   * Enables the recipe detail component to determine the appropriate
   * back navigation destination.
   *
   * @param id - The unique identifier of the selected recipe.
   * @returns void
   */
  showCookbookRecipe(id: string): void {
    this.router.navigate(['/recipe-view', id], {
      queryParams: { from: 'cookbook' },
    });
  }

  /**
   * Navigates to the detailed view of a generated recipe.
   *
   * Passes the recipe identifier as a route parameter and identifies
   * the results page as the navigation source through a query parameter.
   *
   * Enables the recipe detail component to navigate back to the
   * recipe results page.
   *
   * @param id - The unique identifier of the generated recipe.
   * @returns void
   */
  showGeneratedRecipe(id: string): void {
    this.router.navigate(['/recipe-view', id], {
      queryParams: { from: 'results' },
    });
  }
}
