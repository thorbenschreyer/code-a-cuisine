import { Component, inject } from '@angular/core';
import { RecipeGenerationService } from '../../services/recipe-generation';

@Component({
  selector: 'app-cooking-loader',
  imports: [],
  templateUrl: './cooking-loader.html',
  styleUrl: './cooking-loader.scss',
})
export class CookingLoader {

  private recipeGenerationService = inject(RecipeGenerationService);

  isGenerating = this.recipeGenerationService.isGenerating;
  errorMessage = this.recipeGenerationService.errorMessage;

  closeError() {
    this.errorMessage.set(null);
  }

}