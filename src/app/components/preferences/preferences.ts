import { Component, inject, signal, WritableSignal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RecipeGenerationService } from '../../services/recipe-generation';

@Component({
  selector: 'app-preferences',
  imports: [RouterLink],
  templateUrl: './preferences.html',
  styleUrl: './preferences.scss',
})
export class Preferences {
  private recipeService = inject(RecipeGenerationService);
  portions = this.recipeService.portions;
  cooks = this.recipeService.cooks;
  ingredients = this.recipeService.ingredients;
  selectedCookingTime = this.recipeService.cookingTime;
  selectedCuisine = this.recipeService.cuisine;
  selectedDiet = this.recipeService.diet;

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
    const recipeRequest = {
      id: crypto.randomUUID(),
      ingredients: this.ingredients(),
      cooks: this.cooks(),
      portions: this.portions(),
      cookingTime: this.selectedCookingTime(),
      cuisine: this.selectedCuisine(),
      diet: this.selectedDiet(),
    };

    console.log(recipeRequest);
  }
}
