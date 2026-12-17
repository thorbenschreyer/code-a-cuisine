import { Component, computed, signal, inject } from '@angular/core';
import { RecipeService } from '../../services/recipe';
import { ActivatedRoute, RouterLink } from '@angular/router';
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

  // Rezepte und Küchenrichtung

  allRecipes = this.recipeService.allRecipes;

  currentCuisineCategory = this.route.snapshot.paramMap.get('cuisineType');

  cuisineCategory = computed(() =>
    this.allRecipes().filter((recipe) => recipe.cuisine === this.currentCuisineCategory),
  );

  // Navigation

  recipeSource = this.route.snapshot.queryParamMap.get('from');

  backText = computed(() => (this.recipeSource === 'results' ? 'Results' : 'Cookbook'));

  backRoute = computed(() => (this.recipeSource === 'results' ? '/results' : '/cookbook'));

  // ==========================================
  // PAGINATION
  // ==========================================

  // Aktuell ausgewählte Seite
  currentPage = signal<number>(1);

  // Maximale Anzahl Rezepte pro Seite
  readonly recipesPerPage = 15;

  // Berechnet die Anzahl der benötigten Seiten
  totalPages = computed(() =>
    Math.max(1, Math.ceil(this.cuisineCategory().length / this.recipesPerPage)),
  );

  // Holt nur die Rezepte der aktuellen Seite
  displayedRecipes = computed(() => {
    const start = (this.currentPage() - 1) * this.recipesPerPage;

    const end = start + this.recipesPerPage;

    return this.cuisineCategory().slice(start, end);
  });

  // Erstellt die sichtbaren Seitenzahlen
  paginationPages = computed<(number | string)[]>(() => {
    const total = this.totalPages();
    const current = this.currentPage();

    // Bei maximal 5 Seiten alle Seiten anzeigen
    if (total <= 5) {
      return Array.from({ length: total }, (_, index) => index + 1);
    }

    // Wenn wir uns am Anfang befinden
    if (current <= 3) {
      return [1, 2, 3, '...', total];
    }

    // Wenn wir uns am Ende befinden
    if (current >= total - 2) {
      return [1, '...', total - 2, total - 1, total];
    }

    // Wenn wir uns in der Mitte befinden
    return [1, '...', current - 1, current, current + 1, '...', total];
  });

  // ==========================================
  // PAGINATION FUNCTIONS
  // ==========================================

  // Navigiert zu einer bestimmten Seite
  goToPage(page: number | string) {
    if (
      typeof page !== 'number' ||
      page < 1 ||
      page > this.totalPages() ||
      page === this.currentPage()
    ) {
      return;
    }

    this.currentPage.set(page);

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  }

  // Navigiert zur nächsten Seite
  nextPage() {
    this.goToPage(this.currentPage() + 1);
  }

  // Navigiert zur vorherigen Seite
  previousPage() {
    this.goToPage(this.currentPage() - 1);
  }
}
