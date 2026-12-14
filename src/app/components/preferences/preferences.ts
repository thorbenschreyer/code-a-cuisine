import { Component, inject, signal, WritableSignal } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { RecipeGenerationService } from '../../services/recipe-generation';
import { CookingLoader } from '../cooking-loader/cooking-loader';

@Component({
  selector: 'app-preferences',
  imports: [RouterLink, CookingLoader],
  templateUrl: './preferences.html',
  styleUrls: ['./preferences.scss', './preferences-resp.scss']
})
export class Preferences {
  private recipeGenerationService = inject(RecipeGenerationService);
  portions = this.recipeGenerationService.portions;
  cooks = this.recipeGenerationService.cooks;
  ingredients = this.recipeGenerationService.ingredients;
  selectedCookingTime = this.recipeGenerationService.cookingTime;
  selectedCuisine = this.recipeGenerationService.cuisine;
  selectedDiet = this.recipeGenerationService.diet;
  isGenerating = this.recipeGenerationService.isGenerating;
  errorMessage = this.recipeGenerationService.errorMessage;

  router = inject(Router)

  cookingTimeList = ['Quick', 'Medium', 'Complex'];
  cuisineList = ['German', 'Italian', 'Indian', 'Japanese', 'Gourmet', 'Fusion'];
  dietList = ['Vegetarian', 'Vegan', 'Keto', 'No Preferences'];

  setBadge(type: WritableSignal<string>, value: string) {
    type.set(value);
  }

  addAmount(typeOfAmount: WritableSignal<number>) {
    if (typeOfAmount === this.portions) {
      typeOfAmount.update((value) => (value < 12 ? value + 1 : value));
    } else if (typeOfAmount === this.cooks) {
      typeOfAmount.update((value) => (value < 3 ? value + 1 : value));
    }
  }

  removeAmount(typeOfAmount: WritableSignal<number>) {
    typeOfAmount.update((value) => (value > 1 ? value - 1 : value));
  }

  generateRecipe() {
    if (this.isGenerating()) return;
    this.errorMessage.set(null);
    this.isGenerating.set(true);
    const recipeRequest = {
      id: crypto.randomUUID(),
      ingredients: this.ingredients(),
      cooks: this.cooks(),
      portions: this.portions(),
      cookingTime: this.selectedCookingTime(),
      cuisine: this.selectedCuisine(),
      diet: this.selectedDiet(),
    };
    this.recipeGenerationService.generateRecipe(recipeRequest).subscribe({
      next: (response) => {
        // Wir speichern die empfangenen Rezepte
        // in unserem Signal im Service
        this.recipeGenerationService.generatedRecipes.set(response.recipes);

        // Kontrolle der empfangenen Rezepte
        console.log(this.recipeGenerationService.generatedRecipes());

        // Wir beenden die Ladeanimation
        this.isGenerating.set(false);

        this.router.navigate(['/results'])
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
