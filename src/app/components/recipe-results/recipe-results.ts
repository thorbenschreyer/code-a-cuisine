import { Component, computed, inject } from '@angular/core';
import { RecipeGenerationService } from '../../services/recipe-generation';
import { RecipeService } from '../../services/recipe';
import { RouterLink } from '@angular/router';

/**
 * Displays the recipe results page of the application.
 *
 * Presents up to three recipe suggestions together with
 * the selected cooking time and dietary preference.
 *
 * Retrieves recipe data through the recipe service and
 * provides access to individual recipe details.
 */
@Component({
  selector: 'app-recipe-results',
  imports: [RouterLink],
  templateUrl: './recipe-results.html',
  styleUrls: ['./recipe-results.scss', './recipe-results-resp.scss'],
})
export class RecipeResults {
  // ==================================================
  // DEPENDENCY INJECTION
  // ==================================================

  /** Service responsible for managing recipe generation data and state. */
  recipeGenrationService = inject(RecipeGenerationService);

  /** Service responsible for retrieving and managing stored recipes. */
  recipeService = inject(RecipeService);

  // ==================================================
  // RECIPE DATA
  // ==================================================

  /** Shared signal containing all recipes retrieved by the recipe service. */
  allRecipes = this.recipeService.allRecipes;

  /**
   * Computed signal containing the first three available recipes.
   *
   * Currently uses stored recipes as temporary results for
   * development and testing purposes.
   *
   * Automatically updates whenever the shared recipe list changes.
   */
  generatedRecipes = this.recipeGenrationService.generatedRecipes;

  // ==================================================
  // RECIPE PREFERENCES
  // ==================================================

  /** Shared signal containing the selected cooking time category. */
  cookingTime = this.recipeGenrationService.cookingTime;

  /** Shared signal containing the selected dietary preference. */
  diet = this.recipeGenrationService.diet;

  // ==================================================
  // LIFECYCLE HOOKS
  // ==================================================

  /**
   * Initializes the component and requests the available recipes.
   *
   * The retrieved recipes are stored in the shared recipe service
   * and automatically reflected in the computed recipe results.
   *
   * @returns void
   */
  ngOnInit(): void {
    this.recipeService.loadAllRecipes();
  }
}