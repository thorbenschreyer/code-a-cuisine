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

  addAmount(typeOfAmount: WritableSignal<number>) {
    if (typeOfAmount === this.portions) {
      typeOfAmount.update((value) => (value === 12 ? value : value + 1));
    } else if (typeOfAmount === this.persons) {
      typeOfAmount.update((value) => (value === 3 ? value : value + 1));
    }
  }

  removeAmount(typeOfAmount: WritableSignal<number>) {
    typeOfAmount.update((value) => (value > 1 ? value - 1 : value));
  }
}
