import { NgModule } from '@angular/core';
import { ExtraOptions, RouterModule, Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { UserRegisterComponent } from './components/user-register/user-register.component';
import { EngineerRegisterComponent } from './components/engineer-register/engineer-register.component';
import { LoginComponent } from './components/login/login.component';
import { UserDashboardComponent } from './components/user-dashboard/user-dashboard.component';
import { CreateTicketComponent } from './components/create-ticket/create-ticket.component';
import { EngineerDashboardComponent } from './components/engineer-dashboard/engineer-dashboard.component';
import { ViewTicketsComponent } from './components/view-ticket/view-ticket.component';
import { TicketDetailComponent } from './components/ticket-detail/ticket-detail.component';
import { ViewRemarksComponent } from './components/view-remarks/view-remarks.component';
import { PendingTicketComponent } from './components/pending-ticket/pending-ticket.component';
import { UserProfileDashboardComponent } from './components/user-profile-dashboard/user-profile-dashboard.component';
import { ServiceDashboardComponent } from './components/service-dashboard/service-dashboard.component';
import { UserComponent } from './components/user/user.component';
import { ResetPasswordComponent } from './components/reset-password/reset-password.component';
import { ClientComponent } from './components/client/client.component';
import { RoleGuard } from './role.guard';
// import { UserGroupComponent } from './components/user-group/user-group.component';

const routes: Routes = [
  { path: '', component: DashboardComponent },
  { path: 'user-register', component: UserRegisterComponent },
  { path: 'engineer-register', component: EngineerRegisterComponent },
  { path: 'login', component: LoginComponent },
  { path: 'create-ticket', component: CreateTicketComponent },
  {
    path: 'service-dashboard',
    component: ServiceDashboardComponent,
    children: [
      { path: 'engineer', component: UserComponent },
      { path: 'view-ticket', component: ViewTicketsComponent },
      { path: 'client', component: ClientComponent },
      { path: 'view-remarks/:id', component: ViewRemarksComponent },
      // {path:'user-group',component:UserGroupComponent}
    ],
    canActivate: [RoleGuard],
    data: { roles: ['SERVICE'] }
  },
  {
    path: 'user-dashboard',
    component: UserDashboardComponent,
    children: [
      { path: 'user-profile-dashboard', component: UserProfileDashboardComponent },
      { path: '', redirectTo: 'user-profile-dashboard', pathMatch: 'full' }
    ]
  },

  {
    path: 'engineer-dashboard',
    component: EngineerDashboardComponent,
    children: [
      { path: 'pending-tickets', component: PendingTicketComponent },
      { path: 'ticket-detail/:id', component: TicketDetailComponent },
      { path: '', redirectTo: 'pending-tickets', pathMatch: 'full' },
    ],
    canActivate: [RoleGuard],
    data: { roles: ['ENGINEER'] }
  },
  { path: 'ticket-detail/:id', component: TicketDetailComponent },
  { path: '**', redirectTo: '' }
];

const routerOptions: ExtraOptions = {
  onSameUrlNavigation: 'reload'
};

@NgModule({
  imports: [RouterModule.forRoot(routes,routerOptions)],
  exports: [RouterModule]
})
export class AppRoutingModule { }