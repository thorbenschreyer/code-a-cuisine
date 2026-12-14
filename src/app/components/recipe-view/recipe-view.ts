import { Component, computed, inject } from '@angular/core';
import { RecipeService } from '../../services/recipe';
import { RecipeGenerationService } from '../../services/recipe-generation';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-recipe-view',
  imports: [],
  templateUrl: './recipe-view.html',
  styleUrls: ['./recipe-view.scss', './recipe-view-resp.scss',]
})
export class RecipeView {
  recipeService = inject(RecipeService);
  recipeGenerationService = inject(RecipeGenerationService);
  route = inject(ActivatedRoute)

  currentRecipeID = this.route.snapshot.paramMap.get('recipeName')
  loadedRecipe = computed(() => this.recipeService.allRecipes().find( recipe => recipe.id === this.currentRecipeID))
}
