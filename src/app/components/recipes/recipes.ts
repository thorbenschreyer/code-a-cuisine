import { Component, computed, signal, inject } from '@angular/core';
import { RecipeService } from '../../services/recipe';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { RecipeGenerationService } from '../../services/recipe-generation';

@Component({
  selector: 'app-recipes',
  imports: [RouterLink],
  templateUrl: './recipes.html',
  styleUrl: './recipes.scss',
})
export class Recipes {
  recipeService = inject(RecipeService);
  route = inject(ActivatedRoute);
  recipeGenerationService = inject(RecipeGenerationService);

  ngOnInit() {
    this.recipeService.loadAllRecipes();
  }

  allRecipes = this.recipeService.allRecipes;

  currentCuisineCategory = this.route.snapshot.paramMap.get('cuisineType');
  cuisineCategory = computed(() =>
    this.allRecipes().filter((recipe) => recipe.cuisine === this.currentCuisineCategory),
  );

  recipeSource = this.route.snapshot.queryParamMap.get('from');

  backText = computed(() =>
    this.recipeSource === 'results' ? 'Results' : 'Cookbook',
  );

  backRoute = computed(() => (this.recipeSource === 'results' ? '/results' : '/cookbook'));
}
