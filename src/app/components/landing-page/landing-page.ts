import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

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
export class LandingPage {}