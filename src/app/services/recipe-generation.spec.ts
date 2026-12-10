import { TestBed } from '@angular/core/testing';

import { RecipeGenerationService } from './recipe-generation';

describe('RecipeGeneration', () => {
  let service: RecipeGenerationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RecipeGenerationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
