import { Component, computed, signal ,inject } from '@angular/core';
import { RecipeService } from '../../services/recipe';

@Component({
  selector: 'app-recipes',
  imports: [],
  templateUrl: './recipes.html',
  styleUrl: './recipes.scss',
})
export class Recipes {
  recipeService = inject(RecipeService)

  ngOnInit() {
    this.recipeService.loadAllRecipes()
  }

  
  allRecipes = this.recipeService.allRecipes

  recipeCategory = computed(() =>  this.allRecipes().filter(recipe => recipe.cuisine === 'German')
);



}
