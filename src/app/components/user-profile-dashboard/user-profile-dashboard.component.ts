import { Component, OnInit, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { TicketService } from 'src/app/services/ticket.service';
import Chart, { ChartConfiguration, ChartType } from 'chart.js/auto';

@Component({
  selector: 'app-user-profile-dashboard',
  templateUrl: './user-profile-dashboard.component.html',
  styleUrls: ['./user-profile-dashboard.component.css']
})
export class UserProfileDashboardComponent implements OnInit, AfterViewInit {
  @ViewChild('donutChart', { static: false }) donutChart!: ElementRef<HTMLCanvasElement>;

  tickets: any[] = [];
  pendingCount = 0;
  completedCount = 0;
  closedCount = 0;
  allCount = 0;
  chartInstance: Chart<"doughnut"> | null = null;

  displayedAllCount = 0;
  displayedClosedCount = 0;
  displayedPendingCount = 0;
  displayedCompletedCount = 0;

  constructor(private ticketService: TicketService) {}

  ngOnInit(): void {
    this.ticketService.getUserTickets().subscribe(
      (tickets) => {
        this.tickets = tickets;
        this.calculateTicketCounts();
      },
      (error) => console.error('Error fetching user tickets:', error)
    );
  }

  ngAfterViewInit() {
    setTimeout(() => {
      this.animateCounter('displayedAllCount', this.allCount);
      this.animateCounter('displayedPendingCount', this.pendingCount);
      this.animateCounter('displayedCompletedCount', this.completedCount);
      this.animateCounter('displayedClosedCount', this.closedCount);
    }, 500);
  }

  private animateCounter(property: 'displayedAllCount' | 'displayedPendingCount' | 'displayedCompletedCount' | 'displayedClosedCount', target: number) {
    let count = 0;
    const speed = target / 50;

    const interval = setInterval(() => {
      count += Math.ceil(speed);
      if (count >= target) {
        this[property] = target;
        clearInterval(interval);
      } else {
        this[property] = count;
      }
    }, 40);
  }

  private calculateTicketCounts(): void {
    this.pendingCount = this.tickets.filter(t => t.status === 'PENDING').length;
    this.completedCount = this.tickets.filter(t => t.status === 'COMPLETED').length;
    this.closedCount = this.tickets.filter(t => t.status === 'CLOSED').length;
    this.allCount = this.tickets.length;

    setTimeout(() => {
      this.renderChart();
      this.ngAfterViewInit();
    }, 0);
  }

  private renderChart(): void {
    if (this.chartInstance) {
      this.chartInstance.destroy();
    }

    if (this.donutChart && this.donutChart.nativeElement) {
      const config: ChartConfiguration<"doughnut"> = {
        type: "doughnut",
        data: {
          labels: ['Pending', 'Completed','Closed'],
          datasets: [
            {
              data: [this.pendingCount, this.completedCount,this.closedCount],
              backgroundColor: ['#FFA726', '#66BB6A','#EF5350'],
              hoverBackgroundColor: ['#FF9800', '#43A047','#E53935'],
              borderWidth: 2,
              hoverOffset: 10, 
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: true, 
          animation: {
            animateScale: true, 
            animateRotate: true 
          },
          plugins: {
            legend: {
              display:false
            },
            tooltip: {
              callbacks: {
                label: (tooltipItem) => {
                  const label = tooltipItem.label;
                  const value = tooltipItem.raw;
                  return `${label}: ${value} Tickets`;
                }
              }
            }
          },
          onClick: (event, elements) => {
            if (elements.length > 0) {
              const clickedIndex = elements[0].index;
              const label = config.data.labels?.[clickedIndex];
              const value = config.data.datasets[0].data[clickedIndex];
              console.log(`Clicked on: ${label} (${value} tickets)`);
            }
          }
        }
      };

      this.chartInstance = new Chart<"doughnut">(this.donutChart.nativeElement, config);
    }
  }
}
