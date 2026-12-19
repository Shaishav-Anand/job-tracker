import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { JobCard } from './job-card';

describe('JobCard', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [JobCard],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(JobCard);
    fixture.componentRef.setInput('job', {
      id: 1, company: 'XYZ', role: 'Developer', status: 'applied',
    });
    fixture.detectChanges();

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should display the company name', () => {
    const fixture = TestBed.createComponent(JobCard);
    fixture.componentRef.setInput('job', {
      id: 1, company: 'XYZ', role: 'Developer', status: 'applied',
    });
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('XYZ');
  });

  it('should display the role', () => {
    const fixture = TestBed.createComponent(JobCard);
    fixture.componentRef.setInput('job', {
      id: 1, company: 'XYZ', role: 'Developer', status: 'applied',
    });
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Developer');
  });

});