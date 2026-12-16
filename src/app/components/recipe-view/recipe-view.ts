import { Component, computed, inject, signal } from '@angular/core';
import { RecipeService } from '../../services/recipe';
import { RecipeGenerationService } from '../../services/recipe-generation';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-recipe-view',
  imports: [RouterLink],
  templateUrl: './recipe-view.html',
  styleUrls: ['./recipe-view.scss', './recipe-view-resp.scss'],
})
export class RecipeView {
  recipeService = inject(RecipeService);
  recipeGenerationService = inject(RecipeGenerationService);
  route = inject(ActivatedRoute);
  routeParams = toSignal(this.route.paramMap);

  ngOnInit() {
    this.recipeService.loadAllRecipes();
  }

  currentRecipeID = this.route.snapshot.paramMap.get('recipeName');
  loadedRecipe = computed(() => this.recipeService.allRecipes().find( recipe => recipe.id === this.currentRecipeID))


  isLiked = signal<boolean>(false);

  likeRecipe() {
    if (this.isLiked()) return;

    this.isLiked.set(true);
    this.recipeService.likeRecipe();
  }
}
