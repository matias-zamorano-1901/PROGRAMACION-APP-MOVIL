import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MiColoniaPage } from './mi-colonia.page';

describe('MiColoniaPage', () => {
  let component: MiColoniaPage;
  let fixture: ComponentFixture<MiColoniaPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(MiColoniaPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
