import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { RecipeGenerationService } from '../../services/recipe-generation';

/**
 * Displays the cookbook overview and provides access to
 * recipes grouped by cuisine.
 *
 * Allows users to select a cuisine and navigate to the
 * corresponding recipe overview page.
 */
@Component({
  selector: 'app-cookbook',
  imports: [RouterLink],
  templateUrl: './cookbook.html',
  styleUrls: ['./cookbook.scss', './cookbook-resp.scss'],
})
export class Cookbook {
  /** Service responsible for recipe generation and recipe navigation. */
  recipeGenerationService = inject(RecipeGenerationService);

  /** Angular router used to navigate between application pages. */
  router = inject(Router);

  /**
   * Navigates to the recipe overview of the selected cuisine.
   *
   * @param cuisine - The name of the selected cuisine.
   * @returns void
   */
  showClickedCuisine(cuisine: string): void {
    this.router.navigate(['/recipes', cuisine]);
  }
}