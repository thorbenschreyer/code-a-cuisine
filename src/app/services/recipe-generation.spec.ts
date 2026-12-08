import { TestBed } from '@angular/core/testing';

import { RecipeGeneration } from './recipe-generation';

describe('RecipeGeneration', () => {
  let service: RecipeGeneration;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RecipeGeneration);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
