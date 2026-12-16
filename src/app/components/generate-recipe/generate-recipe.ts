import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { Ingredient } from '../../interfaces/ingredient';
import { RecipeGenerationService } from '../../services/recipe-generation';

@Component({
  selector: 'app-generate-recipe',
  imports: [FormsModule, RouterLink],
  templateUrl: './generate-recipe.html',
  styleUrls: ['./generate-recipe.scss', './generate-recipe-resp.scss'],
})
export class GenerateRecipe {

  ngOnInit() {
    this.checkRequestValidity()
  }

  // ==================================================
  // DEPENDENCY INJECTION
  // ==================================================
  private router = inject(Router);
  private recipeService = inject(RecipeGenerationService);

  // ==================================================
  // INGREDIENT DATA
  // ==================================================

  // Stores all ingredients added by the user.
  ingredients = this.recipeService.ingredients;

  // Available measurement units.
  unitList = ['gram', 'piece', 'ml'];

  // ==================================================
  // INGREDIENT INPUT STATE
  // ==================================================

  // Current ingredient name and amount.
  ingredient: string = '';
  amount: number | string = 100;

  // Displayed unit and its stored representation.
  usedUnit = 'gram';
  savedUnit = 'g';

  // Controls the visibility of the unit dropdown.
  unitIsShown = signal(false);

  // ==================================================
  // INGREDIENT EDIT STATE
  // ==================================================

  // Identifies the ingredient currently being edited.
  // A null value indicates that no ingredient is being edited.
  editItemId = signal<string | null>(null);
  errorMessage = signal<string | null>(null);

  // Temporary amount used during editing.
  editAmount: number | string = 100;

  // Displayed and stored units during editing.
  usedEditUnit = 'gram';
  savedEditUnit = 'g';

  // Controls the visibility of the edit unit dropdown.
  editUnitisShown = signal(false);

  // ==================================================
  // UNIT SELECTION
  // ==================================================

  /**
   * Updates the selected unit for a new ingredient.
   * Converts the displayed unit into its stored representation.
   *
   * @param clickedUnit - The unit selected by the user.
   */
  setUnitValue(clickedUnit: string) {
    this.usedUnit = clickedUnit;

    switch (clickedUnit) {
      case 'gram':
        this.savedUnit = 'g';
        break;

      case 'piece':
        this.savedUnit = 'pcs.';
        break;

      case 'ml':
        this.savedUnit = 'ml';
        break;
    }
  }

  /**
   * Updates the selected unit of the ingredient being edited.
   * Stores the new unit temporarily until the changes are saved.
   *
   * @param clickedUnit - The unit selected during editing.
   */
  setEditUnitValue(clickedUnit: string) {
    this.usedEditUnit = clickedUnit;

    switch (clickedUnit) {
      case 'gram':
        this.savedEditUnit = 'g';
        break;

      case 'piece':
        this.savedEditUnit = 'pcs.';
        break;

      case 'ml':
        this.savedEditUnit = 'ml';
        break;
    }
  }

  // ==================================================
  // INGREDIENT MANAGEMENT
  // ==================================================

  /**
   * Adds a new ingredient to the ingredient list.
   * Generates a unique ID to identify the ingredient
   * during editing and deletion.
   */
addIngredient() {
  // Prevent adding ingredients while editing.
  if (this.editItemId() !== null) return;

  this.checkRequestValidity();

  if (this.errorMessage() !== null) return;

  this.ingredients.update((items) => [
    ...items,
    {
      id: crypto.randomUUID(),
      ingredient: this.ingredient.trim(),
      amount: this.normalizeAmount(this.amount),
      unit: this.savedUnit,
    },
  ]);

  this.ingredient = '';
}

  /**
   * Activates edit mode for the selected ingredient.
   * Copies the existing values into temporary edit variables
   * without modifying the original ingredient.
   *
   * Uses the View Transition API to animate the layout change.
   *
   * @param editItem - The ingredient selected for editing.
   */
  editIngredient(editItem: Ingredient) {
    document.startViewTransition(() => {
      this.editAmount = editItem.amount;
      this.savedEditUnit = editItem.unit;

      // Convert the stored unit into its display value.
      switch (editItem.unit) {
        case 'g':
          this.usedEditUnit = 'gram';
          break;

        case 'pcs.':
          this.usedEditUnit = 'piece';
          break;

        case 'ml':
          this.usedEditUnit = 'ml';
          break;
      }

      // Activate edit mode for the selected ingredient.
      this.editItemId.set(editItem.id);

      // Validate the current edit input.
      this.checkRequestValidity();
    });
  }

  /**
   * Saves the modified amount and unit of the active ingredient.
   * Updates only the ingredient matching the current edit ID.
   * All other ingredients remain unchanged.
   *
   * Deactivates edit mode after saving and animates
   * the resulting layout change.
   */
  saveIngredient() {
    this.checkRequestValidity();

    if (this.errorMessage() !== null) return;

    document.startViewTransition(() => {
      this.ingredients.update((items) =>
        items.map((ingredient) =>
          ingredient.id === this.editItemId()
            ? {
                ...ingredient,
                amount: this.normalizeAmount(this.editAmount),
                unit: this.savedEditUnit,
              }
            : ingredient,
        ),
      );

      this.editItemId.set(null);
    });
  }

  /**
   * Removes an ingredient from the ingredient list
   * by filtering out the matching unique ID.
   *
   * @param deleteItem - The ID of the ingredient to remove.
   */
  deleteIngredient(deleteItem: string) {
    this.ingredients.update((items) => items.filter((ingredient) => ingredient.id != deleteItem));
  }

  // ==================================================
  // UI INTERACTIONS & ANIMATIONS
  // ==================================================

  /**
   * Toggles the visibility of the edit unit dropdown.
   * Uses the View Transition API to smoothly animate
   * the resulting layout changes.
   */
  toggleEditDropdown() {
    document.startViewTransition(() => {
      this.editUnitisShown.update((value) => !value);
    });
  }

  // ==================================================
  // INGREDIENT VALIDATION
  // ==================================================

  /**
   * Converts an entered amount into a number.
   * Supports commas and dots as decimal separators.
   */
  private normalizeAmount(amount: number | string): number {
    return Number(String(amount).replace(',', '.'));
  }

  /**
   * Validates the ingredient name and amount.
   *
   * @param amount - The entered ingredient amount.
   * @param ingredient - The entered ingredient name.
   * @returns An error message or null if the input is valid.
   */
  validateRequest(amount: number | string, ingredient?: string): string | null {
    const ingredientRegex = /^\p{L}{2,}(?:[ -]\p{L}+)*$/u;
    const amountRegex = /^\d+([.,]\d+)?$/;

    // Validate ingredient name if provided.
    if (ingredient !== undefined && !ingredientRegex.test(ingredient.trim())) {
      return 'Please enter a valid ingredient name.';
    }

    // Validate amount format.
    if (!amountRegex.test(String(amount))) {
      return 'Please enter a valid amount.';
    }

    // Convert amount into a number.
    const normalizedAmount = this.normalizeAmount(amount);

    // Validate the numeric value.
    if (!Number.isFinite(normalizedAmount) || normalizedAmount <= 0) {
      return 'The amount must be a valid number greater than zero.';
    }

    return null;
  }

  /**
   * Validates the current input and updates the error state.
   */
  checkRequestValidity() {
    const error =
      this.editItemId() !== null
        ? this.validateRequest(this.editAmount)
        : this.validateRequest(this.amount, this.ingredient);

    this.errorMessage.set(error);
  }

  nextStep() {
    this.router.navigate(['/preferences']);
  }
}
