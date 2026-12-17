import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/**
 * Displays the privacy policy of the application.
 *
 * Provides information about the collection, processing,
 * storage, and protection of personal data.
 *
 * Informs users about their privacy rights and the handling
 * of personal data within the application.
 *
 * Supports navigation to other application pages through
 * Angular's RouterLink directive.
 */
@Component({
  selector: 'app-privacy',
  imports: [RouterLink],
  templateUrl: './privacy.html',
  styleUrl: './privacy.scss',
})
export class Privacy {}