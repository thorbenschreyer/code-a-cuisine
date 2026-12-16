import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { RecipeGenerationService } from '../../services/recipe-generation';

@Component({
  selector: 'app-cookbook',
  imports: [RouterLink],
  templateUrl: './cookbook.html',
  styleUrls: ['./cookbook.scss', './cookbook-resp.scss']
})
export class Cookbook {
  recipeGenerationService = inject(RecipeGenerationService)
  router = inject(Router)
  
showClickedCuisine(cuisine: string) {
  this.router.navigate(['/recipes', cuisine]);
}

}
