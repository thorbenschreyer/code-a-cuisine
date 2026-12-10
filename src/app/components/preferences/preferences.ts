import { Component, inject, signal, WritableSignal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RecipeGenerationService } from '../../services/recipe-generation';
import { CookingLoader } from '../cooking-loader/cooking-loader';

@Component({
  selector: 'app-preferences',
  imports: [RouterLink, CookingLoader],
  templateUrl: './preferences.html',
  styleUrl: './preferences.scss',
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

 this.recipeGenerationService
    .generateRecipe(recipeRequest)
    .subscribe({
      next: (response) => {
        console.log('Response from n8n:', response);
      },
      error: (error) => {
        console.error('Error from n8n:', error);
      }
    });
}
}
