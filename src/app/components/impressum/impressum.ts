import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/**
 * Displays the legal notice (Impressum) of the application.
 *
 * Provides legally required information about the application
 * operator, including contact details and legal disclosures.
 *
 * Supports navigation to other application pages through
 * Angular's RouterLink directive.
 */
@Component({
  selector: 'app-impressum',
  imports: [RouterLink],
  templateUrl: './impressum.html',
  styleUrl: './impressum.scss',
})
export class Impressum {}