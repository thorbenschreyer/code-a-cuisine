import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Recipe } from '../interfaces/recipe.interface';
import { Observable } from 'rxjs';

/**
 * Manages the retrieval and local state of published recipes.
 *
 * Communicates with the Supabase backend through its REST API
 * to retrieve recipes and update recipe likes.
 *
 * Provides shared access to recipe data, loading states, and
 * error messages using Angular signals.
 *
 * Available as a singleton service throughout the application.
 */
@Injectable({
  providedIn: 'root',
})
export class RecipeService {
  /** HTTP client used to communicate with the Supabase REST API. */
  private http = inject(HttpClient);

  /** Base URL of the Supabase project. */
  private supabaseUrl = 'https://evesoqwlsvqcjvfwkkle.supabase.co';

  /**
   * Public API key used to access the Supabase REST API.
   *
   * Intended for client-side usage. Database access permissions
   * are controlled by Supabase Row Level Security policies
   * and database privileges.
   */
  private supabaseKey = 'sb_publishable_wKBrcqDJY-st6dSGn6cWlw_407D-XEH';

  /**
   * Signal containing the published recipes retrieved from Supabase.
   *
   * Provides shared access to recipe data across application components.
   * Initialized with an empty array.
   */
  allRecipes = signal<Recipe[]>([]);

  /**
 * Computed signal containing the five most popular recipes.
 *
 * Creates a copy of the shared recipe array and sorts the recipes
 * by their total number of likes in descending order.
 *
 * Returns a maximum of five recipes without modifying the
 * original recipe array.
 *
 * Automatically updates whenever the shared recipe list
 * or the number of recipe likes changes.
 */
topFiveRecipes = computed(() =>
  [...this.allRecipes()]
    .sort((a, b) => b.likes - a.likes)
    .slice(0, 5),
);

  /**
   * Signal indicating whether a recipe retrieval request is in progress.
   *
   * Used to control loading indicators and prevent simultaneous
   * recipe retrieval requests.
   *
   * Defaults to false.
   */
  isLoading = signal<boolean>(false);

  /**
   * Signal containing the current recipe retrieval error message.
   *
   * Provides shared access to error information for displaying
   * user-friendly messages across application components.
   *
   * A null value indicates that no error is currently stored.
   */
  errorMessage = signal<string | null>(null);

  /**
   * Submits a like for the specified recipe.
   *
   * Calls the increment_recipe_likes database function through
   * the Supabase Remote Procedure Call (RPC) endpoint.
   *
   * The database function increments the stored like count
   * and returns the updated value.
   *
   * Returns an observable that allows the calling component
   * to handle the response and potential HTTP errors.
   *
   * @param recipeId - The unique identifier of the recipe to like.
   * @returns An observable emitting the updated number of likes.
   */
  likeRecipe(recipeId: string): Observable<number> {
    return this.http.post<number>(
      `${this.supabaseUrl}/rest/v1/rpc/increment_recipe_likes`,
      {
        p_recipe_id: recipeId,
      },
      {
        headers: {
          apikey: this.supabaseKey,
        },
      },
    );
  }

  /**
   * Retrieves published recipes from the Supabase database.
   *
   * Prevents simultaneous retrieval requests while a loading
   * operation is already in progress.
   *
   * Clears previous error messages and activates the loading state
   * before submitting the HTTP GET request.
   *
   * Requests all recipe properties, filters for published recipes,
   * and sorts the results by creation date in descending order.
   *
   * On success, stores the retrieved recipes in the shared signal.
   *
   * On failure, logs the error and stores a user-friendly error message.
   *
   * Deactivates the loading state after receiving a successful
   * or failed response.
   *
   * @returns void
   */
  loadAllRecipes(): void {
    if (this.isLoading()) return;

    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.http
      .get<Recipe[]>(`${this.supabaseUrl}/rest/v1/recipes`, {
        headers: {
          apikey: this.supabaseKey,
        },
        params: {
          select: '*',
          is_published: 'eq.true',
          order: 'created_at.desc',
        },
      })
      .subscribe({
        next: (recipes) => {
          this.allRecipes.set(recipes);
          this.isLoading.set(false);
        },

        error: (error) => {
          console.error(error);

          this.errorMessage.set('Could not load recipes.');

          this.isLoading.set(false);
        },
      });
  }

  /**
   * Updates the like count of a specific recipe in the local recipe list.
   *
   * Searches the shared recipe array for a recipe matching
   * the provided identifier.
   *
   * Creates a new array and replaces the matching recipe with
   * an updated object while preserving all other recipe properties.
   *
   * Automatically triggers updates in components that depend
   * on the shared recipe signal.
   *
   * Only updates the local application state and does not
   * submit an additional database request.
   *
   * @param recipeId - The unique identifier of the recipe to update.
   * @param likes - The updated total number of likes returned by the backend.
   * @returns void
   */
  updateRecipeLikes(recipeId: string, likes: number): void {
    this.allRecipes.update((items) =>
      items.map((recipe) => (recipe.id === recipeId ? { ...recipe, likes: likes } : recipe)),
    );
  }
}
