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
  persons = this.recipeService.persons;
  selectedCookingTime = this.recipeService.cookingTime;
  selectedCuisine = this.recipeService.cuisine;
  selectedDiet = this.recipeService.diet;

  cookingTimeList = ['Quick', 'Medium', 'Complex'];
  cuisineList = ['German', 'Italian', 'Indian', 'Japanese', 'Gourmet', 'Fusion'];
  dietList = ['Vegetarian', 'Vegan', 'Keto', 'No Preferences'];

  setBadge(type: WritableSignal<string>, typeFromList: string) {
    type.set(typeFromList);
    console.log(typeFromList);
  }

  addAmount(typeOfAmount: WritableSignal<number>) {
    if (typeOfAmount === this.portions) {
      typeOfAmount.update((value) => (value < 12 ? value : value + 1));
    } else if (typeOfAmount === this.persons) {
      typeOfAmount.update((value) => (value < 3 ? value : value + 1));
    }
  }

  removeAmount(typeOfAmount: WritableSignal<number>) {
    typeOfAmount.update((value) => (value > 1 ? value - 1 : value));
  }
}
