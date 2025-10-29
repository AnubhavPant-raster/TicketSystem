import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ThemeService } from 'src/app/services/theme.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent {
  constructor(private router: Router) {}

  navigateTo(route: string) {
    this.router.navigate([`/${route}`]);
  }
  fullText: string = "Welcome to Ticketing System";
  displayedText: string = "";
  index: number = 0;
  deleting: boolean = false;
  speed: number = 100; 

  ngOnInit() {
    this.animateText();
  }

  animateText() {
    setInterval(() => {
      if (!this.deleting) {
        if (this.index < this.fullText.length) {
          this.displayedText += this.fullText.charAt(this.index);
          this.index++;
        } else {
          this.deleting = true;
        }
      } else {
        if (this.index > 0) {
          this.displayedText = this.fullText.substring(0, this.index - 1);
          this.index--;
        } else {
          this.deleting = false;
        }
      }
    }, this.speed);
  }
}