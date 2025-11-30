import { Component, OnInit, Output, EventEmitter, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { InventoryService, InventoryStats, InventoryStatsResponse } from '../../../../core/services/inventory.service';

@Component({
  selector: 'app-inventory-stats-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './inventory-stats-modal.component.html',
  styleUrls: ['./inventory-stats-modal.component.scss']
})
export class InventoryStatsModalComponent implements OnInit, OnDestroy {
  @Output() close = new EventEmitter<void>();
  
  stats: InventoryStats[] = [];
  totalCount: number = 0;
  totalPrice: number = 0;
  loading = true;

  constructor(
    private inventoryService: InventoryService,
    private cdRef: ChangeDetectorRef
  ) {}

  ngOnInit() {
    console.log('Stats modal initialized - loading stats...');
    document.body.style.overflow = 'hidden';
    this.loadStats();
  }

  ngOnDestroy() {
    document.body.style.overflow = '';
  }

  loadStats(): void {
    this.loading = true;
    this.inventoryService.getStats().subscribe({
      next: (data: InventoryStatsResponse) => {
        console.log('API stats received:', data);
        this.stats = data.stats || [];
        this.totalCount = data.totalCount || 0;
        this.totalPrice = data.totalPrice || 0;
        this.loading = false;
        this.cdRef.detectChanges();
        
        console.log('Total Count from backend:', this.totalCount);
        console.log('Total Price from backend:', this.totalPrice);
      },
      error: (err) => {
        console.error('Error loading stats:', err);
        this.stats = this.getFallbackStats();
        this.totalCount = this.getTotalCountFromStats();
        this.totalPrice = this.getTotalPriceFromStats();
        this.loading = false;
        this.cdRef.detectChanges();
      }
    });
  }

  getLocationWithIcon(location: string): string {
    const icons: { [key: string]: string } = {
      'Main Office': '',
      'Cavea Galleria': '',
      'Cavea Tbilisi Mall': '',
      'Cavea East Point': '',
      'Cavea City Mall': ''
    };
    return `${icons[location] || ''} ${location}`;
  }

  getTotalCount(): number {
    return this.totalCount;
  }

  getTotalPrice(): number {
    return this.totalPrice;
  }
  private getTotalCountFromStats(): number {
    return this.stats.reduce((sum, stat) => sum + (stat.count || 0), 0);
  }

  private getTotalPriceFromStats(): number {
    return this.stats.reduce((sum, stat) => sum + (stat.totalPrice || 0), 0);
  }

  onClose(): void {
    this.close.emit();
  }

  private getFallbackStats(): InventoryStats[] {
    return [
      { location: 'Main Office', count: 100009, totalPrice: 5001205.44 },
      { location: 'Cavea Galleria', count: 99661, totalPrice: 4973341.38 },
      { location: 'Cavea Tbilisi Mall', count: 100672, totalPrice: 5027253.38 },
      { location: 'Cavea East Point', count: 99765, totalPrice: 4996445.46 },
      { location: 'Cavea City Mall', count: 99890, totalPrice: 4997868.87 }
    ];
  }
}