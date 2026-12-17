import { Component, inject } from '@angular/core';
import { RecipeGenerationService } from '../../services/recipe-generation';

/**
 * Displays a loading overlay during the recipe generation process.
 *
 * Provides visual feedback while recipes are being generated
 * and displays an error message if the generation fails.
 * Allows users to dismiss the error overlay.
 */
@Component({
  selector: 'app-cooking-loader',
  imports: [],
  templateUrl: './cooking-loader.html',
  styleUrl: './cooking-loader.scss',
})
export class CookingLoader {
  /** Service responsible for managing the recipe generation process. */
  private recipeGenerationService = inject(RecipeGenerationService);

  /** Signal indicating whether recipe generation is currently in progress. */
  isGenerating = this.recipeGenerationService.isGenerating;

  /** Signal containing the current error message or null if no error exists. */
  errorMessage = this.recipeGenerationService.errorMessage;

  /**
   * Clears the current error message and dismisses the error overlay.
   *
   * @returns void
   */
  closeError(): void {
    this.errorMessage.set(null);
  }
}