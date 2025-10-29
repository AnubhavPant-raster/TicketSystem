import { Component, NgZone, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TicketService } from '../../services/ticket.service';
import { Router } from '@angular/router';
import { UserService } from 'src/app/services/user.service';
import { OtpService } from 'src/app/services/otp.service';
import { Organization } from '../model/organization.model';

@Component({
  selector: 'app-create-ticket',
  templateUrl: './create-ticket.component.html',
  styleUrls: ['./create-ticket.component.css']
})
export class CreateTicketComponent implements OnInit {
  ticketForm!: FormGroup;
  submitted = false;
  errorMessage: string = '';
  successMessage: string = '';
  otpSent: boolean = false;
  otpVerified: boolean = false;
  otpError: string = '';
  detectedOrgName: string = '';
  manualEntryAllowed: boolean = false;


  constructor(
    private fb: FormBuilder,
    private ticketService: TicketService,
    private router: Router,
    private userService: UserService,
    private otpService: OtpService,
    private ngZone: NgZone
  ) { }

  ngOnInit(): void {
    this.ticketForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(5)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      username: ['', Validators.required],
      organization: ['', Validators.required],
      phoneNumber: ['', Validators.required],
      otpCode: ['', Validators.required],
      department: ['', Validators.required]
    });

    this.detectLocationAndFillOrganization();
  }

  // setNearestOrganizationFromLocation(): void {
  //   if (navigator.geolocation) {
  //     navigator.geolocation.getCurrentPosition((position) => {
  //       const lat = position.coords.latitude;
  //       const lng = position.coords.longitude;

  //       this.userService.getNearestOrganization(lat, lng).subscribe({
  //         next: (org: any) => {
  //           if (org && org.id && org.organization) {
  //             this.ticketForm.get('organizationId')?.setValue(org.id);
  //             this.detectedOrgName = org.organization;
  //           } else {
  //             this.errorMessage = 'No nearby organization found.';
  //           }
  //         },
  //         error: (err) => {
  //           console.error('Error finding nearest organization', err);
  //           this.errorMessage = 'Failed to find nearest organization.';
  //         }
  //       });
  //     }, (error) => {
  //       console.error('Geolocation error:', error);
  //       this.errorMessage = 'Location access denied or unavailable.';
  //     });
  //   } else {
  //     console.warn('Geolocation not supported in this browser');
  //     this.errorMessage = 'Geolocation not supported.';
  //   }
  // }

  detectLocationAndFillOrganization() {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
  
        this.userService.getNearestOrganization(lat, lng).subscribe({
          next: (organization: any) => {
            // console.log('Detected org:', organization.organization);
            if (organization) {
              this.ticketForm.patchValue({ organization: organization.organization,organizationId:organization.id });
              this.manualEntryAllowed = false;
            } else {
              this.manualEntryAllowed = true; 
              this.ticketForm.patchValue({ organization: '' });
            }
          },
          error: () => {
            this.manualEntryAllowed = true;
            this.ticketForm.patchValue({ organization: '' });
          }
        });
      }, (error) => {
        console.error('Geolocation error:', error);
        this.manualEntryAllowed = true;
      });
    } else {
      alert('Geolocation is not supported by your browser.');
      this.manualEntryAllowed = true;
    }
  }
  


  sendOtp(): void {
    const phone = this.ticketForm.value.phoneNumber;
    if (!phone) {
      this.errorMessage = 'Please enter a phone number first.';
      return;
    }

    this.otpService.sendOtp(phone).subscribe({
      next: () => {
        this.ngZone.run(() => {
          this.otpSent = true;
          this.otpError = '';
          this.successMessage = 'OTP sent successfully!';
          setTimeout(() => this.successMessage = '', 3000);
        });
      },
      error: (err) => {
        this.ngZone.run(() => {
          this.otpError = 'Failed to send OTP. Please check the number.';
          this.successMessage = '';
          setTimeout(() => this.otpError = '', 3000);
        });
        console.error('OTP send error:', err);
      }
    });
  }

  verifyOtp() {
    const phone = this.ticketForm.get('phoneNumber')?.value;
    const otp = this.ticketForm.get('otpCode')?.value;

    this.otpService.verifyOtp(phone, otp).subscribe({
      next: (res) => {
        this.otpVerified = res.verified;
        if (!res.verified) {
          this.errorMessage = 'OTP verification failed.';
          setTimeout(() => this.errorMessage = '', 3000);
        }
      },
      error: () => {
        this.otpVerified = false;
        this.errorMessage = 'Entered OTP Incorrect.';
        setTimeout(() => this.errorMessage = '', 3000);
      }
    });
  }

  submitTicket(): void {
    this.submitted = true;
    if (this.ticketForm.invalid) return;

    const { phoneNumber, otpCode } = this.ticketForm.value;

    this.otpService.verifyOtp(phoneNumber, otpCode).subscribe({
      next: (res) => {
        if (res.verified) {
          this.actualTicketSubmit();
        } else {
          this.errorMessage = 'Invalid or expired OTP.';
          setTimeout(() => this.errorMessage = '', 3000);
        }
      },
      error: () => {
        this.errorMessage = 'OTP verification failed.';
        setTimeout(() => this.errorMessage = '', 3000);
      }
    });
  }

  actualTicketSubmit(): void {
    const formData = this.ticketForm.value;

    console.log(formData);
    

    const ticketPayload = {
      title: formData.title,
      description: formData.description,
      username: formData.username,
      userMobNo: formData.phoneNumber,
      organization: formData.organization,  
      department: formData.department
    };
    

    this.ticketService.createTicket(ticketPayload).subscribe({
      next: (response) => {
        this.successMessage = response.message || 'Ticket created successfully.';
        setTimeout(() => this.successMessage = '', 5000);
        this.ticketForm.reset();
        this.submitted = false;
        this.otpSent = false;
        this.otpVerified = false;
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Failed to create ticket.';
        setTimeout(() => this.errorMessage = '', 6000);
      }
    });
  }

  gotoHomePage(): void {
    this.router.navigate(['']);
  }
}
