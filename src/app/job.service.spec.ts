import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { JobService } from './job.service';

describe('JobService', () => {
  let service: JobService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        JobService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(JobService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should start with no jobs', () => {
    expect(service.jobs().length).toBe(0);
  });

  it('should move a job from applied to interview', () => {
    // Arrange — ek job seed karo
    service['_jobs'].set([
      { id: 1, company: 'XYZ', role: 'Developer', status: 'applied' },
    ]);

    // Act — status update karo
    service.updateStatus(1);

    // Assert — naya status check karo
    expect(service.jobs()[0].status).toBe('interview');
  });

  it('should advance interview to offer', () => {
    service['_jobs'].set([
      { id: 1, company: 'XYZ', role: 'Developer', status: 'interview' },
    ]);

    service.updateStatus(1);

    expect(service.jobs()[0].status).toBe('offer');
  });

});