import { Component, computed, inject, signal } from '@angular/core';
import { RecipeService } from '../../services/recipe';
import { RecipeGenerationService } from '../../services/recipe-generation';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';

/**
 * Displays the detailed view of an individual recipe.
 *
 * Retrieves the selected recipe based on its unique identifier
 * provided through the route parameters.
 *
 * Provides access to recipe information, ingredients, nutritional
 * values, and cooking instructions.
 *
 * Manages recipe likes and dynamically determines the back navigation
 * based on the page from which the recipe was opened.
 */
@Component({
  selector: 'app-recipe-view',
  imports: [RouterLink],
  templateUrl: './recipe-view.html',
  styleUrls: ['./recipe-view.scss', './recipe-view-resp.scss'],
})
export class RecipeView {
  // ==================================================
  // DEPENDENCY INJECTION
  // ==================================================

  /** Service responsible for retrieving and managing stored recipes. */
  recipeService = inject(RecipeService);

  /** Service responsible for managing recipe generation data and state. */
  recipeGenerationService = inject(RecipeGenerationService);

  /** Provides access to the current route and its parameters. */
  route = inject(ActivatedRoute);

  // ==================================================
  // LIFECYCLE HOOKS
  // ==================================================

  /**
   * Initializes the component and requests the available recipes.
   *
   * The retrieved recipes are stored in the shared recipe service
   * and used to identify the currently selected recipe.
   *
   * @returns void
   */
  ngOnInit(): void {
    this.recipeService.loadAllRecipes();
  }

  // ==================================================
  // ROUTE PARAMETERS & RECIPE DATA
  // ==================================================

  /**
   * Signal containing the current route parameters.
   *
   * Converts the route parameter observable into an Angular signal
   * to provide reactive access to parameter changes.
   */
  routeParams = toSignal(this.route.paramMap);

  /**
   * Unique identifier of the selected recipe.
   *
   * Retrieved from the recipeName parameter of the current route
   * snapshot. A null value indicates that no identifier was provided.
   */
  currentRecipeID = this.route.snapshot.paramMap.get('recipeName');

  /**
   * Computed signal containing the currently selected recipe.
   *
   * Searches the shared recipe list for a recipe matching
   * the current recipe identifier.
   *
   * Automatically updates whenever the shared recipe list changes.
   * Returns undefined if no matching recipe is available.
   */
  loadedRecipe = computed(() =>
    this.recipeService.allRecipes().find((recipe) => recipe.id === this.currentRecipeID),
  );

  // ==================================================
  // RECIPE LIKE STATE
  // ==================================================

  /**
   * Signal indicating whether a like has been submitted or is
   * currently being submitted during the current component instance.
   *
   * Prevents repeated like requests while the recipe view is active.
   * Resets when a new component instance is created.
   */
  isLiked = signal<boolean>(false);

  // ==================================================
  // RECIPE LIKE MANAGEMENT
  // ==================================================

  /**
   * Submits a like for the currently selected recipe.
   *
   * Prevents the request if no recipe is available or if a like
   * has already been submitted during the current component instance.
   *
   * Updates the local like state immediately to prevent duplicate
   * requests and provide visual feedback to the user.
   *
   * On success, updates the recipe's like count in the shared
   * recipe service using the value returned by the backend.
   *
   * On failure, logs the error and resets the local like state,
   * allowing the user to retry the request.
   *
   * @returns void
   */
  likeRecipe(): void {
    const recipe = this.loadedRecipe();

    // Prevent invalid or repeated like requests.
    if (!recipe || this.isLiked()) return;

    // Update the local like state immediately.
    this.isLiked.set(true);

    // Submit the like request and handle the asynchronous response.
    this.recipeService.likeRecipe(recipe.id).subscribe({
      next: (likes) => {
        // Update the like count in the shared recipe service.
        this.recipeService.updateRecipeLikes(recipe.id, likes);

        console.log('Neue Anzahl Likes:', likes);
      },
      error: (error) => {
        // Log the failed request and restore the local like state.
        console.error('Like konnte nicht gespeichert werden:', error);

        this.isLiked.set(false);
      },
    });
  }

  // ==================================================
  // DYNAMIC BACK NAVIGATION
  // ==================================================

  /**
   * Identifies the page from which the recipe was opened.
   *
   * Retrieved from the from query parameter of the current route
   * snapshot and used to determine the back navigation destination.
   */
  recipeSource = this.route.snapshot.queryParamMap.get('from');

  /**
   * Computed signal containing the label of the back navigation button.
   *
   * Displays Results when the recipe was opened from the results page.
   * Otherwise, displays Cookbook as the default navigation label.
   */
  backText = computed(() => (this.recipeSource === 'results' ? 'Results' : 'Cookbook'));

  /**
   * Computed signal containing the destination of the back navigation.
   *
   * Returns the results route when the recipe was opened from
   * the recipe results page.
   *
   * Defaults to the cookbook route when no recognized source
   * is provided, including direct access through a recipe URL.
   */
  backRoute = computed(() => (this.recipeSource === 'results' ? '/results' : '/cookbook'));
}
