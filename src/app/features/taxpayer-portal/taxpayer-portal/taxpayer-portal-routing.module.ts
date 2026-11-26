import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PortalLayoutComponent } from '../layout/portal-layout/portal-layout.component';
import { PortalHomeComponent } from '../pages/portal-home/portal-home.component';
import { PortalTinComponent } from '../pages/portal-tin/portal-tin.component';
import { AuthGuard } from '../../../core/guards/auth.guard';
import { Role } from '../../../core/constants/roles.constants';
import { PortalItrComponent } from '../pages/portal-itr/portal-itr.component';
import { PortalApplicationStatusComponent } from '../pages/portal-application-status/portal-application-status.component';
import { PortalAuditDetailComponent } from '../pages/portal-audit-detail/portal-audit-detail.component';
import { PortalAuditListComponent } from '../pages/portal-audit-list/portal-audit-list.component';
import { PortalAppealCreateComponent } from '../pages/portal-appeal-create/portal-appeal-create.component';
import { PortalAppealDetailComponent } from '../pages/portal-appeal-detail/portal-appeal-detail.component';
import { PortalAppealListComponent } from '../pages/portal-appeal-list/portal-appeal-list.component';
const routes: Routes = [
  {
    path: '',
    component: PortalLayoutComponent,
    children: [
      { path: '', component: PortalHomeComponent },
      { path: 'itr', component: PortalItrComponent },
      {
        path: 'application-status',
        component: PortalApplicationStatusComponent,
      },
      { path: 'audits', component: PortalAuditListComponent },
      { path: 'audits/:id', component: PortalAuditDetailComponent },

      {
        path: 'taxpayers',
        loadChildren: () =>
          import('../../../features/taxpayer-management/taxpayer/taxpayer.module').then(
            (m) => m.TaxpayerModule,
          ),
      },
      {
        path: 'businesses',
        loadChildren: () =>
          import('../../../features/business-registration/business/business.module').then(
            (m) => m.BusinessModule,
          ),
      },
      {
        path: 'tin',
        component: PortalTinComponent,
        canActivate: [AuthGuard],
        data: { roles: [Role.TAXPAYER] },
      },
      { path: 'tin/view/:id', redirectTo: 'tin', pathMatch: 'full' },
      { path: 'tin/create', redirectTo: 'tin', pathMatch: 'full' },
      { path: 'tin/edit/:id', redirectTo: 'tin', pathMatch: 'full' },
      {
        path: 'payments',
        loadChildren: () =>
          import('../../../features/payments/payment/payment.module').then(
            (m) => m.PaymentModule,
          ),
      },
      {
        path: 'notices',
        loadChildren: () =>
          import('../../../features/notices-notifications/notice/notice.module').then(
            (m) => m.NoticeModule,
          ),
      },
      {
        path: 'vat-returns',
        loadChildren: () =>
          import('../../../features/vat-returns/vat-returns/vat-returns.module').then(
            (m) => m.VatReturnsModule,
          ),
      },
      {
        path: 'vat-registration',
        loadChildren: () =>
          import('../../../features/vat-registration/vat-registration/vat-registration.module').then(
            (m) => m.VatRegistrationModule,
          ),
      },
      {
        path: 'documents',
        loadChildren: () =>
          import('../../../features/document-verification/document/document-verification.module').then(
            (m) => m.DocumentVerificationModule,
          ),
      },
      {
        path: 'ait',
        loadChildren: () =>
          import('../../../features/ait/ait/ait.module').then(
            (m) => m.AitModule,
          ),
      },
      
      { path: 'appeals', component: PortalAppealListComponent },
      { path: 'appeals/new', component: PortalAppealCreateComponent },
      { path: 'appeals/:id', component: PortalAppealDetailComponent },

      {
        path: 'income-tax-returns',
        loadChildren: () =>
          import('../../../features/income-tax-returns/income-tax-returns/income-tax-returns.module').then(
            (m) => m.IncomeTaxReturnsModule,
          ),
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class TaxpayerPortalRoutingModule {}
