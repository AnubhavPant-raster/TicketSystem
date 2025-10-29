import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';

import { CreateTicketComponent } from './components/create-ticket/create-ticket.component';
import { ViewTicketsComponent } from './components/view-ticket/view-ticket.component';
// import { PendingTicketComponent } from './components/pending-ticket/pending-ticket.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { LoginComponent } from './components/login/login.component';
import { UserRegisterComponent } from './components/user-register/user-register.component';
import { EngineerRegisterComponent } from './components/engineer-register/engineer-register.component';
import { UserDashboardComponent } from './components/user-dashboard/user-dashboard.component';
import { EngineerDashboardComponent } from './components/engineer-dashboard/engineer-dashboard.component';
import { TicketDetailComponent } from './components/ticket-detail/ticket-detail.component';
import { ViewRemarksComponent } from './components/view-remarks/view-remarks.component';
import { SidebarComponent } from './components/sidebar/sidebar.component';
import { TopNavbarComponent } from './components/top-navbar/top-navbar.component';
import { ThemeTogglerComponent } from './components/theme-toggler/theme-toggler.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import {MatCardModule} from '@angular/material/card';
import { provideFirebaseApp, initializeApp } from '@angular/fire/app';
import {MatFormFieldModule} from '@angular/material/form-field';
import { UserProfileDashboardComponent } from './components/user-profile-dashboard/user-profile-dashboard.component';
import { ServiceDashboardComponent } from './components/service-dashboard/service-dashboard.component';
import { UserComponent } from './components/user/user.component';
import { ResetPasswordComponent } from './components/reset-password/reset-password.component';
import { ClientComponent } from './components/client/client.component';
import { environment } from './environments/environment';
import { PendingTicketComponent } from './components/pending-ticket/pending-ticket.component';
@NgModule({
  declarations: [
    AppComponent,
    CreateTicketComponent,
    ViewTicketsComponent,    DashboardComponent,
    LoginComponent,
    UserRegisterComponent,
    EngineerRegisterComponent,
    UserDashboardComponent,
    EngineerDashboardComponent,
    TicketDetailComponent,
    ViewRemarksComponent,
    SidebarComponent,
    TopNavbarComponent,
    ThemeTogglerComponent,
    UserProfileDashboardComponent,
    ServiceDashboardComponent,
    UserComponent,
    ResetPasswordComponent,
    ClientComponent,
    PendingTicketComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    BrowserAnimationsModule,
    MatCardModule,
    MatFormFieldModule
  ],
  providers: [
    { provide: DatePipe, useValue: new DatePipe('en-GB') }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
