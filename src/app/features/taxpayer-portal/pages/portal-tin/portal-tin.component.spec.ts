import { CommonModule } from '@angular/common';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { API_ENDPOINTS } from '../../../../core/constants/api.constants';
import { AuthService } from '../../../../core/services/auth.service';
import { PortalTinComponent } from './portal-tin.component';

describe('PortalTinComponent', () => {
  let fixture: ComponentFixture<PortalTinComponent>;
  let http: HttpTestingController;
  let page: HTMLElement;
  const record = { id: 17, taxpayerId: 3, taxpayerName: 'Demo Taxpayer', tinNumber: 'TIN-DEMO', status: 'Active' };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommonModule, HttpClientTestingModule],
      declarations: [PortalTinComponent],
      providers: [{ provide: AuthService, useValue: { currentUser: { taxpayerId: 3 } } }],
    }).compileComponents();
    fixture = TestBed.createComponent(PortalTinComponent);
    http = TestBed.inject(HttpTestingController);
    page = fixture.nativeElement;
    fixture.detectChanges();
  });
  afterEach(() => http.verify());

  it('shows an unissued record without staff actions', () => {
    http.expectOne(API_ENDPOINTS.TINS.LIST).flush([]);
    fixture.detectChanges();
    expect(page.textContent).toContain('No TIN issued yet');
    expect(page.querySelector('button, a')).toBeNull();
  });

  it('recognizes the older no-TIN response only for the current taxpayer', () => {
    http.expectOne(API_ENDPOINTS.TINS.LIST).flush({ message: 'No TIN found for taxpayer: 3' },
      { status: 400, statusText: 'Bad Request' });
    fixture.detectChanges();
    expect(page.textContent).toContain('No TIN issued yet');
  });

  for (const [status, message] of [
    [400, 'No TIN found for taxpayer: 4'], [400, 'Invalid request'],
    [403, 'No TIN found for taxpayer: 3'], [503, 'Service unavailable'],
  ] as const) {
    it('offers retry on ' + status + ' / ' + message, () => {
      http.expectOne(API_ENDPOINTS.TINS.LIST).flush({ message }, { status, statusText: 'Request failed' });
      fixture.detectChanges();
      expect(page.querySelector('[role="alert"]')).not.toBeNull();
      page.querySelector('button')!.click();
      http.expectOne(API_ENDPOINTS.TINS.LIST).flush([record]);
      fixture.detectChanges();
      expect(page.textContent).toContain(record.tinNumber);
      expect(page.textContent).not.toContain('Retry');
    });
  }

  it('does not display records belonging to another taxpayer', () => {
    http.expectOne(API_ENDPOINTS.TINS.LIST).flush([{ ...record, taxpayerId: 4 }]);
    fixture.detectChanges();
    expect(page.textContent).not.toContain(record.tinNumber);
    expect(page.querySelector('[role="alert"]')).not.toBeNull();
  });

  it('downloads the issued certificate and permits a retry if it fails', () => {
    http.expectOne(API_ENDPOINTS.TINS.LIST).flush([record]);
    fixture.detectChanges();
    const button = page.querySelector('button')!;
    expect(button.textContent).toContain('Download certificate');
    button.click();
    const request = http.expectOne(API_ENDPOINTS.TINS.DOWNLOAD_CERT(record.id));
    expect(request.request.responseType).toBe('blob');
    request.error(new ErrorEvent('error'));
    fixture.detectChanges();
    expect(button.disabled).toBeFalse();
    expect(page.querySelector('[role="alert"]')).not.toBeNull();
    const save = spyOn(HTMLAnchorElement.prototype, 'click');
    button.click();
    http.expectOne(API_ENDPOINTS.TINS.DOWNLOAD_CERT(record.id)).flush(new Blob(['%PDF'], { type: 'application/pdf' }));
    fixture.detectChanges();
    expect(save).toHaveBeenCalled();
    expect(page.querySelector('[role="alert"]')).toBeNull();
  });
});
