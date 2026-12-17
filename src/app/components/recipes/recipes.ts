import { Component, computed, signal, inject } from '@angular/core';
import { RecipeService } from '../../services/recipe';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { RecipeGenerationService } from '../../services/recipe-generation';

/**
 * Displays a paginated overview of recipes belonging to a selected cuisine.
 *
 * Retrieves available recipes through the recipe service and filters
 * them according to the cuisine specified in the route parameters.
 *
 * Manages pagination, displays a maximum of 15 recipes per page,
 * and provides dynamic back navigation based on the navigation source.
 */
@Component({
  selector: 'app-recipes',
  imports: [RouterLink],
  templateUrl: './recipes.html',
  styleUrls: ['./recipes.scss', './recipe-resp.scss']
})
export class Recipes {
  /** Service responsible for retrieving and managing stored recipes. */
  recipeService = inject(RecipeService);

  /** Provides access to the current route and its parameters. */
  route = inject(ActivatedRoute);

  /** Service responsible for recipe generation and recipe navigation. */
  recipeGenerationService = inject(RecipeGenerationService);

  /**
   * Initializes the component and requests the available recipes.
   *
   * The retrieved recipes are stored in the shared recipe service
   * and automatically reflected in the filtered recipe list.
   *
   * @returns void
   */
  ngOnInit(): void {
    this.recipeService.loadAllRecipes();
  }

  /** Shared signal containing all recipes retrieved by the recipe service. */
  allRecipes = this.recipeService.allRecipes;

  /**
   * Name of the currently selected cuisine.
   *
   * Retrieved from the cuisineType parameter of the current route
   * snapshot. A null value indicates that no cuisine was specified.
   */
  currentCuisineCategory = this.route.snapshot.paramMap.get('cuisineType');

  /**
   * Computed signal containing all recipes matching the selected cuisine.
   *
   * Automatically updates whenever the shared recipe list changes.
   * Provides the data source for pagination and recipe display.
   */
  cuisineCategory = computed(() =>
    this.allRecipes().filter((recipe) => recipe.cuisine === this.currentCuisineCategory),
  );

  /**
   * Identifies the page from which the recipe overview was opened.
   *
   * Retrieved from the from query parameter of the current route
   * snapshot and used to determine the back navigation destination.
   */
  recipeSource = this.route.snapshot.queryParamMap.get('from');

  /**
   * Computed signal containing the label of the back navigation button.
   *
   * Displays Results when the navigation source is the results page.
   * Otherwise, displays Cookbook as the default label.
   */
  backText = computed(() => (this.recipeSource === 'results' ? 'Results' : 'Cookbook'));

  /**
   * Computed signal containing the destination of the back navigation.
   *
   * Returns the results route when the navigation source is the
   * results page. Otherwise, defaults to the cookbook route.
   */
  backRoute = computed(() => (this.recipeSource === 'results' ? '/results' : '/cookbook'));

  /**
   * Signal containing the currently selected page number.
   *
   * Pagination starts at page one and updates whenever
   * the user selects a different page.
   */
  currentPage = signal<number>(1);

  /** Maximum number of recipes displayed on a single page. */
  readonly recipesPerPage = 15;

  /**
   * Computed signal containing the total number of available pages.
   *
   * Divides the number of recipes in the selected cuisine by the
   * maximum number of recipes per page and rounds up the result.
   *
   * Ensures that at least one page is available, even when
   * the selected cuisine contains no recipes.
   */
  totalPages = computed(() =>
    Math.max(1, Math.ceil(this.cuisineCategory().length / this.recipesPerPage)),
  );

  /**
   * Computed signal containing the recipes displayed on the current page.
   *
   * Calculates the start and end indices based on the selected page
   * and the maximum number of recipes per page.
   *
   * Automatically updates whenever the current page or the
   * filtered recipe list changes.
   */
  displayedRecipes = computed(() => {
    const start = (this.currentPage() - 1) * this.recipesPerPage;
    const end = start + this.recipesPerPage;

    return this.cuisineCategory().slice(start, end);
  });

  /**
   * Computed signal containing the visible pagination elements.
   *
   * Displays all page numbers when five or fewer pages are available.
   * For larger page counts, displays a shortened selection of page
   * numbers based on the current page position.
   *
   * Uses ellipsis placeholders to represent omitted page numbers
   * and maintain a compact pagination layout.
   */
  paginationPages = computed<(number | string)[]>(() => {
    const total = this.totalPages();
    const current = this.currentPage();

    if (total <= 5) {
      return Array.from({ length: total }, (_, index) => index + 1);
    }

    if (current <= 3) {
      return [1, 2, 3, '...', total];
    }

    if (current >= total - 2) {
      return [1, '...', total - 2, total - 1, total];
    }

    return [1, '...', current - 1, current, current + 1, '...', total];
  });

  /**
   * Navigates to the specified recipe page.
   *
   * Rejects non-numeric pagination elements, page numbers outside
   * the available range, and requests targeting the current page.
   *
   * Updates the current page signal and smoothly scrolls the
   * browser window to the top after a successful page change.
   *
   * @param page - The selected page number or pagination placeholder.
   * @returns void
   */
  goToPage(page: number | string): void {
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

  /**
   * Navigates to the next available recipe page.
   *
   * Delegates page validation and navigation to the goToPage method.
   * Prevents navigation beyond the last available page.
   *
   * @returns void
   */
  nextPage(): void {
    this.goToPage(this.currentPage() + 1);
  }

  /**
   * Navigates to the previous available recipe page.
   *
   * Delegates page validation and navigation to the goToPage method.
   * Prevents navigation below the first available page.
   *
   * @returns void
   */
  previousPage(): void {
    this.goToPage(this.currentPage() - 1);
  }
}
