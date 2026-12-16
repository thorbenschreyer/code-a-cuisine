import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Recipe } from '../interfaces/recipe.interface';

@Injectable({
  providedIn: 'root',
})
export class RecipeService {
  private http = inject(HttpClient);

  private supabaseUrl = 'https://evesoqwlsvqcjvfwkkle.supabase.co';
  private supabaseKey = 'sb_publishable_wKBrcqDJY-st6dSGn6cWlw_407D-XEH';

  // SIGNALS

  // Alle veröffentlichten Rezepte
  allRecipes = signal<Recipe[]>([]);

  // Status des Ladevorgangs
  isLoading = signal<boolean>(false);

  // Fehlermeldung
  errorMessage = signal<string | null>(null);

  // FUNCTIONS

  likeRecipe(recipeId: string) {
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

  loadAllRecipes() {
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
          // Alle Rezepte im Signal speichern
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

  updateRecipeLikes(recipeId: string, likes: number) {
    this.allRecipes.update((items) =>
      items.map((recipe) => (recipe.id === recipeId ? { ...recipe, likes: likes } : recipe)),
    );
  }
}
