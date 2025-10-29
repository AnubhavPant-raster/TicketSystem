import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EngineerRegisterComponent } from './engineer-register.component';

describe('EngineerRegisterComponent', () => {
  let component: EngineerRegisterComponent;
  let fixture: ComponentFixture<EngineerRegisterComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [EngineerRegisterComponent]
    });
    fixture = TestBed.createComponent(EngineerRegisterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
