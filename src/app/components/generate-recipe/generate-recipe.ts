import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { Ingredient } from '../../interfaces/ingredient';
import { RecipeGenerationService } from '../../services/recipe-generation';

/**
 * Provides the ingredient management interface for recipe generation.
 *
 * Allows users to add, edit, and remove ingredients, specify amounts,
 * and select measurement units.
 *
 * Validates user input, maintains the ingredient list through the
 * recipe generation service, and provides navigation to the
 * recipe preferences page.
 */
@Component({
  selector: 'app-generate-recipe',
  imports: [FormsModule, RouterLink],
  templateUrl: './generate-recipe.html',
  styleUrls: ['./generate-recipe.scss', './generate-recipe-resp.scss'],
})
export class GenerateRecipe {
  // ==================================================
  // LIFECYCLE HOOKS
  // ==================================================

  /**
   * Initializes the component and validates the initial input state.
   *
   * @returns void
   */
  ngOnInit(): void {
    this.checkRequestValidity();
  }

  // ==================================================
  // DEPENDENCY INJECTION
  // ==================================================

  /** Angular router used to navigate between application pages. */
  private router = inject(Router);

  /** Service responsible for managing recipe generation data and state. */
  private recipeService = inject(RecipeGenerationService);

  // ==================================================
  // INGREDIENT DATA
  // ==================================================

  /** Shared signal containing all ingredients added by the user. */
  ingredients = this.recipeService.ingredients;

  /** Available measurement units displayed in the unit dropdown. */
  unitList = ['gram', 'piece', 'ml'];

  // ==================================================
  // INGREDIENT INPUT STATE
  // ==================================================

  /** Name of the ingredient currently being entered. */
  ingredient: string = '';

  /**
   * Amount of the ingredient currently being entered.
   * Supports numeric values and string-based user input.
   */
  amount: number | string = 100;

  /** Currently selected measurement unit displayed in the input field. */
  usedUnit = 'gram';

  /** Abbreviated measurement unit stored in the ingredient object. */
  savedUnit = 'g';

  /** Signal controlling the visibility of the ingredient unit dropdown. */
  unitIsShown = signal(false);

  // ==================================================
  // INGREDIENT EDIT STATE
  // ==================================================

  /**
   * Signal containing the unique ID of the ingredient being edited.
   * A null value indicates that no ingredient is currently being edited.
   */
  editItemId = signal<string | null>(null);

  /**
   * Signal containing the current validation error message.
   * A null value indicates that the current input is valid.
   */
  errorMessage = signal<string | null>(null);

  /**
   * Temporary ingredient amount used during editing.
   * Changes are applied to the original ingredient only when saved.
   */
  editAmount: number | string = 100;

  /** Measurement unit displayed while editing an existing ingredient. */
  usedEditUnit = 'gram';

  /** Temporary abbreviated measurement unit used during editing. */
  savedEditUnit = 'g';

  /** Signal controlling the visibility of the edit unit dropdown. */
  editUnitisShown = signal(false);

  // ==================================================
  // UNIT SELECTION
  // ==================================================

  /**
   * Updates the selected measurement unit for a new ingredient.
   *
   * Converts the displayed unit into its abbreviated representation
   * for consistent storage within the ingredient object.
   *
   * @param clickedUnit - The measurement unit selected by the user.
   * @returns void
   */
  setUnitValue(clickedUnit: string): void {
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
   * Updates the selected measurement unit of the ingredient being edited.
   *
   * Converts the displayed unit into its abbreviated representation
   * and stores it temporarily until the changes are saved.
   *
   * @param clickedUnit - The measurement unit selected during editing.
   * @returns void
   */
  setEditUnitValue(clickedUnit: string): void {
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
   * Adds a new ingredient to the shared ingredient list.
   *
   * Validates the current input, normalizes the entered amount,
   * and generates a unique identifier for the new ingredient.
   *
   * Prevents ingredients from being added while another ingredient
   * is being edited or when the current input is invalid.
   *
   * Clears the ingredient name after successfully adding the ingredient.
   *
   * @returns void
   */
  addIngredient(): void {
    // Prevent adding ingredients while editing.
    if (this.editItemId() !== null) return;

    this.checkRequestValidity();

    // Prevent adding ingredients with invalid input.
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
   *
   * Copies the existing amount and measurement unit into temporary
   * edit properties without modifying the original ingredient.
   *
   * Converts the stored measurement unit into its display value
   * and validates the initialized edit input.
   *
   * Uses the View Transition API to animate the layout change.
   *
   * @param editItem - The ingredient selected for editing.
   * @returns void
   */
  editIngredient(editItem: Ingredient): void {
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

      // Validate the initialized edit input.
      this.checkRequestValidity();
    });
  }

  /**
   * Saves the modified amount and measurement unit of an ingredient.
   *
   * Validates the current edit input before applying any changes.
   * Updates only the ingredient matching the active edit ID,
   * while preserving all other ingredients and their properties.
   *
   * Deactivates edit mode after saving and uses the View Transition
   * API to animate the resulting layout change.
   *
   * @returns void
   */
  saveIngredient(): void {
    this.checkRequestValidity();

    // Prevent saving ingredients with invalid input.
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
   * Removes an ingredient from the shared ingredient list.
   *
   * Filters out the ingredient matching the provided unique ID
   * while preserving all remaining ingredients.
   *
   * @param deleteItem - The unique ID of the ingredient to remove.
   * @returns void
   */
  deleteIngredient(deleteItem: string): void {
    this.ingredients.update((items) => items.filter((ingredient) => ingredient.id != deleteItem));
  }

  // ==================================================
  // UI INTERACTIONS & ANIMATIONS
  // ==================================================

  /**
   * Toggles the visibility of the edit unit dropdown.
   *
   * Uses the View Transition API to animate the transition
   * between the expanded and collapsed dropdown states.
   *
   * @returns void
   */
  toggleEditDropdown(): void {
    document.startViewTransition(() => {
      this.editUnitisShown.update((value) => !value);
    });
  }

  // ==================================================
  // INGREDIENT VALIDATION
  // ==================================================

  /**
   * Converts an ingredient amount into a numeric value.
   *
   * Supports both commas and dots as decimal separators
   * to accommodate different regional input formats.
   *
   * @param amount - The numeric or string-based ingredient amount.
   * @returns The converted numeric value, or NaN if conversion fails.
   */
  private normalizeAmount(amount: number | string): number {
    return Number(String(amount).replace(',', '.'));
  }

  /**
   * Validates an ingredient name and amount.
   *
   * Checks the ingredient name against the permitted character
   * pattern when a name is provided.
   *
   * Validates the amount format and ensures that the normalized
   * amount is a finite numeric value greater than zero.
   *
   * @param amount - The ingredient amount entered by the user.
   * @param ingredient - The optional ingredient name to validate.
   * @returns A descriptive error message if validation fails,
   * or null if the provided input is valid.
   */
  validateRequest(amount: number | string, ingredient?: string): string | null {
    const ingredientRegex = /^\p{L}{2,}(?:[ -]\p{L}+)*$/u;
    const amountRegex = /^\d+([.,]\d+)?$/;

    // Validate the ingredient name if provided.
    if (ingredient !== undefined && !ingredientRegex.test(ingredient.trim())) {
      return 'Please enter a valid ingredient name.';
    }

    // Validate the amount format.
    if (!amountRegex.test(String(amount))) {
      return 'Please enter a valid amount.';
    }

    // Normalize the entered amount.
    const normalizedAmount = this.normalizeAmount(amount);

    // Ensure that the amount is finite and greater than zero.
    if (!Number.isFinite(normalizedAmount) || normalizedAmount <= 0) {
      return 'The amount must be a valid number greater than zero.';
    }

    return null;
  }

  /**
   * Validates the current ingredient input and updates the error state.
   *
   * Determines whether the user is adding a new ingredient or editing
   * an existing ingredient and validates the corresponding input fields.
   *
   * Stores the validation result in the error message signal.
   *
   * @returns void
   */
  checkRequestValidity(): void {
    const error =
      this.editItemId() !== null
        ? this.validateRequest(this.editAmount)
        : this.validateRequest(this.amount, this.ingredient);

    this.errorMessage.set(error);
  }

  // ==================================================
  // NAVIGATION
  // ==================================================

  /**
   * Navigates to the recipe preferences page.
   *
   * The shared recipe generation service preserves the ingredient
   * list for the subsequent recipe configuration process.
   *
   * @returns void
   */
  nextStep(): void {
    this.router.navigate(['/preferences']);
  }
}
