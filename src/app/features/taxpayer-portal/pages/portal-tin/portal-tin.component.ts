import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { finalize, Subject, takeUntil } from 'rxjs';
import { API_ENDPOINTS } from '../../../../core/constants/api.constants';
import { AuthService } from '../../../../core/services/auth.service';
import { BaseApiService } from '../../../../core/services/base-api.service';
import { Tin } from '../../../../models/tin.model';

@Component({
  selector: 'app-portal-tin',
  templateUrl: './portal-tin.component.html',
  styleUrls: ['./portal-tin.component.css'],
})
export class PortalTinComponent implements OnInit, OnDestroy {
  tin: Tin | null = null;
  state: 'loading' | 'empty' | 'issued' | 'error' = 'loading';
  downloading = false;
  downloadFailed = false;
  private readonly destroyed$ = new Subject<void>();

  constructor(
    private http: HttpClient,
    private auth: AuthService,
    private api: BaseApiService,
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.tin = null;
    this.state = 'loading';
    const taxpayerId = this.auth.currentUser?.taxpayerId;
    this.http.get<Tin[]>(API_ENDPOINTS.TINS.LIST).pipe(takeUntil(this.destroyed$)).subscribe({
      next: records => {
        if (Array.isArray(records) && records.length === 0) {
          this.state = 'empty';
        } else if (Array.isArray(records) && records.length === 1 && taxpayerId != null &&
                   records[0]?.taxpayerId === taxpayerId && records[0].id > 0 && records[0].tinNumber) {
          this.tin = records[0];
          this.state = 'issued';
        } else {
          this.state = 'error';
        }
      },
      error: (error: HttpErrorResponse) => {
        // Older API deployments return this exact 400 for an unissued TIN.
        const unissued = taxpayerId != null && error.status === 400 &&
          error.error?.message === 'No TIN found for taxpayer: ' + taxpayerId;
        this.state = unissued ? 'empty' : 'error';
      },
    });
  }

  download(tin: Tin): void {
    if (this.downloading) return;
    this.downloading = true;
    this.downloadFailed = false;
    this.api.downloadTinCertificate(tin.id)
      .pipe(takeUntil(this.destroyed$), finalize(() => this.downloading = false))
      .subscribe({
        next: pdf => {
          const url = URL.createObjectURL(pdf);
          const link = document.createElement('a');
          link.href = url;
          link.download = 'TIN_Certificate_' + tin.tinNumber + '.pdf';
          document.body.appendChild(link);
          link.click();
          link.remove();
          setTimeout(() => URL.revokeObjectURL(url), 0);
        },
        error: () => this.downloadFailed = true,
      });
  }

  ngOnDestroy(): void {
    this.destroyed$.next();
    this.destroyed$.complete();
  }
}
