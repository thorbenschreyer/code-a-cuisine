import { Component, inject, WritableSignal } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { RecipeGenerationService } from '../../services/recipe-generation';
import { CookingLoader } from '../cooking-loader/cooking-loader';

/**
 * Provides the configuration interface for recipe generation.
 *
 * Allows users to specify the number of portions and cooks,
 * select a preferred cooking time, cuisine, and dietary preference.
 *
 * Manages the recipe generation request, handles loading and error
 * states, and navigates to the results page after successful generation.
 */
@Component({
  selector: 'app-preferences',
  imports: [RouterLink, CookingLoader],
  templateUrl: './preferences.html',
  styleUrls: ['./preferences.scss', './preferences-resp.scss'],
})
export class Preferences {
  // ==================================================
  // DEPENDENCY INJECTION
  // ==================================================

  /** Service responsible for managing recipe generation data and state. */
  private recipeGenerationService = inject(RecipeGenerationService);

  /** Angular router used to navigate between application pages. */
  router = inject(Router);

  // ==================================================
  // RECIPE PREFERENCE STATE
  // ==================================================

  /** Shared signal containing the selected number of portions. */
  portions = this.recipeGenerationService.portions;

  /** Shared signal containing the selected number of cooks. */
  cooks = this.recipeGenerationService.cooks;

  /** Shared signal containing the ingredients provided by the user. */
  ingredients = this.recipeGenerationService.ingredients;

  /** Shared signal containing the selected cooking time category. */
  selectedCookingTime = this.recipeGenerationService.cookingTime;

  /** Shared signal containing the selected cuisine. */
  selectedCuisine = this.recipeGenerationService.cuisine;

  /** Shared signal containing the selected dietary preference. */
  selectedDiet = this.recipeGenerationService.diet;

  // ==================================================
  // RECIPE GENERATION STATE
  // ==================================================

  /** Signal indicating whether recipe generation is currently in progress. */
  isGenerating = this.recipeGenerationService.isGenerating;

  /**
   * Signal containing the current recipe generation error message.
   * A null value indicates that no error is currently stored.
   */
  errorMessage = this.recipeGenerationService.errorMessage;

  // ==================================================
  // AVAILABLE PREFERENCES
  // ==================================================

  /** Available cooking time categories for recipe generation. */
  cookingTimeList = ['Quick', 'Medium', 'Complex'];

  /** Available cuisine categories for recipe generation. */
  cuisineList = ['German', 'Italian', 'Indian', 'Japanese', 'Gourmet', 'Fusion'];

  /** Available dietary preferences for recipe generation. */
  dietList = ['Vegetarian', 'Vegan', 'Keto', 'No Preferences'];

  // ==================================================
  // PREFERENCE MANAGEMENT
  // ==================================================

  /**
   * Updates the selected value of a recipe preference.
   *
   * Allows a reusable selection mechanism for cooking time,
   * cuisine, and dietary preference badges.
   *
   * @param type - The writable signal representing the preference.
   * @param value - The preference value selected by the user.
   * @returns void
   */
  setBadge(type: WritableSignal<string>, value: string): void {
    type.set(value);
  }

  /**
   * Increases the selected number of portions or cooks by one.
   *
   * Applies an individual upper limit depending on the provided signal.
   * Portions are limited to 12 and cooks are currently limited to 4.
   *
   * @param typeOfAmount - The writable signal representing portions or cooks.
   * @returns void
   */
  addAmount(typeOfAmount: WritableSignal<number>): void {
    if (typeOfAmount === this.portions) {
      typeOfAmount.update((value) => (value < 12 ? value + 1 : value));
    } else if (typeOfAmount === this.cooks) {
      typeOfAmount.update((value) => (value < 4 ? value + 1 : value));
    }
  }

  /**
   * Decreases the provided numeric preference by one.
   *
   * Ensures that the selected value never falls below one.
   *
   * @param typeOfAmount - The writable signal representing the numeric preference.
   * @returns void
   */
  removeAmount(typeOfAmount: WritableSignal<number>): void {
    typeOfAmount.update((value) => (value > 1 ? value - 1 : value));
  }

  // ==================================================
  // RECIPE GENERATION
  // ==================================================

  /**
   * Initiates the recipe generation process using the selected preferences.
   *
   * Prevents duplicate requests while recipe generation is in progress.
   * Clears previous error messages and activates the loading state.
   *
   * Creates a unique request identifier and combines the provided
   * ingredients with the selected recipe preferences.
   *
   * Submits the request through the recipe generation service.
   * On success, stores the generated recipes and navigates to the
   * results page.
   *
   * On failure, handles rate limit errors and unexpected errors by
   * displaying an appropriate user-friendly error message.
   *
   * Deactivates the loading state after receiving a successful
   * or failed response.
   *
   * @returns void
   */
  generateRecipe(): void {
    // Prevent duplicate recipe generation requests.
    if (this.isGenerating()) return;

    // Reset the previous error state and activate the loading overlay.
    this.errorMessage.set(null);
    this.isGenerating.set(true);

    // Create the recipe generation request using the current preferences.
    const recipeRequest = {
      id: crypto.randomUUID(),
      ingredients: this.ingredients(),
      cooks: this.cooks(),
      portions: this.portions(),
      cookingTime: this.selectedCookingTime(),
      cuisine: this.selectedCuisine(),
      diet: this.selectedDiet(),
    };

    // Submit the request and handle the asynchronous response.
    this.recipeGenerationService.generateRecipe(recipeRequest).subscribe({
      next: (response) => {
        // Store the generated recipes in the shared service.
        this.recipeGenerationService.generatedRecipes.set(response.recipes);

        // Deactivate the loading overlay.
        this.isGenerating.set(false);

        // Navigate to the generated recipe results page.
        this.router.navigate(['/results']);
      },

      error: (error) => {
        if (error.status === 429) {
          if (error.error?.reason === 'IP_LIMIT_REACHED') {
            this.errorMessage.set(
              'You have reached your daily recipe limit. Our chef will be ready for you again tomorrow!',
            );
          } else if (error.error?.reason === 'GLOBAL_LIMIT_REACHED') {
            this.errorMessage.set(
              'Our kitchen has reached its daily capacity. Come back tomorrow for more delicious recipes',
            );
          } else {
            this.errorMessage.set(
              'Our chef needs a little breather. Please try again in a moment.',
            );
          }
        } else {
          this.errorMessage.set('Something went wrong in our kitchen. Please try again later!');
        }
        this.isGenerating.set(false);
      },
    });
  }
}
