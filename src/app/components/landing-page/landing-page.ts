import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RecipeService } from '../../services/recipe';

/**
 * Displays the main landing page of the application.
 *
 * Introduces Code à Cuisine and its core features, providing
 * users with an entry point to the recipe generation process
 * and the cookbook.
 *
 * Supports navigation to other application pages through
 * Angular's RouterLink directive.
 */
@Component({
  selector: 'app-landing-page',
  imports: [RouterLink],
  templateUrl: './landing-page.html',
  styleUrls: ['./landing-page.scss', './landing-page-resp.scss'],
})
export class LandingPage {
  /** Service responsible for retrieving and managing stored recipes. */
  recipeService = inject(RecipeService);

  /**
   * Initializes the component and requests the available recipes.
   *
   * The retrieved recipes are stored in the shared recipe service
   * and automatically reflected in the computed recipe results.
   *
   * @returns void
   */
  ngOnInit(): void {
    this.recipeService.loadAllRecipes();
  }
}
