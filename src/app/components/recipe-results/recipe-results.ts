import { Component, computed, inject } from '@angular/core';
import { RecipeGenerationService } from '../../services/recipe-generation';
import { RecipeService } from '../../services/recipe';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-recipe-results',
  imports: [RouterLink],
  templateUrl: './recipe-results.html',
  styleUrls: ['./recipe-results.scss', './recipe-results-resp.scss']
})
export class RecipeResults {
  recipeGenrationService = inject(RecipeGenerationService);
  recipeService = inject(RecipeService);


  allRecipes = this.recipeService.allRecipes;
  generatedRecipes = computed(() => this.allRecipes().slice(0, 3));

  cookingTime = this.recipeGenrationService.cookingTime
  diet = this.recipeGenrationService.diet

  ngOnInit(): void {
    this.recipeService.loadAllRecipes();
  }
}
