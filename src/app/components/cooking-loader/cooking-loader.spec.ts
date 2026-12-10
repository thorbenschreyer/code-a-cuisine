import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CookingLoader } from './cooking-loader';

describe('CookingLoader', () => {
  let component: CookingLoader;
  let fixture: ComponentFixture<CookingLoader>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CookingLoader],
    }).compileComponents();

    fixture = TestBed.createComponent(CookingLoader);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
