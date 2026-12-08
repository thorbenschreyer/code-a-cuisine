import { Component, signal } from '@angular/core';
import { Ingredient } from '../../interfaces/ingredient';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-generate-recipe',
  imports: [FormsModule, RouterLink],
  templateUrl: './generate-recipe.html',
  styleUrls: ['./generate-recipe.scss', './generate-recipe-resp.scss'],
})
export class GenerateRecipe {
  unitList = ['gram', 'piece', 'ml'];
  usedUnit = "gram";
  savedUnit = "g"
  usedEditUnit = "gram";
  savedEditUnit = "g"
  unitIsShown = signal(false);
  editUnitisShown = signal(false)
  ingredient: string = '';
  amount: number = 100;
  editOpen = signal(false)

  ingredients = signal<Ingredient[]>([]);

  setUnitValue(clickedUnit: string) {
    this.usedUnit = clickedUnit
    switch (clickedUnit) {
      case 'gram':
        this.savedUnit = 'g';
        break;

      case 'piece':
        this.savedUnit = '';
        break;

      case 'ml':
        this.savedUnit = 'ml';
        break;
    }
  }

    setEditUnitValue(clickedUnit: string) {
    this.usedEditUnit = clickedUnit
    switch (clickedUnit) {
      case 'gram':
        this.savedEditUnit = 'g';
        break;

      case 'piece':
        this.savedEditUnit = '';
        break;

      case 'ml':
        this.savedEditUnit = 'ml';
        break;
    }
  }

  addIngredient() {
    this.ingredients.update((items) => [
      ...items,
      {
        ingredient: this.ingredient,
        amount: this.amount,
        unit: this.savedUnit,
      },
    ]);
    console.log(this.ingredients());
  }

editIngredient() {
  document.startViewTransition(() => {
    this.editOpen.update(value => !value);
  });
}

  deleteIngredient () {
    //TODO
    console.log("DELETE");
  }
}
