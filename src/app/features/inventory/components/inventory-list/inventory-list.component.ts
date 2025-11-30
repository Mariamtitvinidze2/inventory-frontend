import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { InventoryService } from '../../../../core/services/inventory.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PaginationComponent } from '../../../../shared/components/pagination/pagination.component';
import { InventoryStatsModalComponent } from '../inventory-stats/inventory-stats-modal.component';

interface Location {
  id: string;
  name: string;
}

@Component({
  selector: 'app-inventory-list',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule, 
    ReactiveFormsModule, 
    PaginationComponent,
    InventoryStatsModalComponent
  ],
  templateUrl: './inventory-list.component.html',
  styleUrls: ['./inventory-list.component.scss']
})
export class InventoryListComponent implements OnInit {
  items: any[] = [];
  locations: Location[] = [];
  total = 0;
  page = 1;
  pageSize = 20;

  selectedLocation = 'all';
  sortField: string = 'name';
  sortOrder: string = 'ASC';
  loadingItems = false;
  
  showModal = false;
  showStatsModal = false;
  showLocationManagementModal = false;
  showAddLocationModal = false;
  showEditLocationModal = false;
  
  addForm: FormGroup;
  addLocationForm: FormGroup;
  editLocationForm: FormGroup;
  
  submitted = false;
  loading = false;
  error = '';
  editingLocation: Location | null = null;

  constructor(
    private inventoryService: InventoryService,
    private router: Router,
    private cdRef: ChangeDetectorRef,
    private fb: FormBuilder
  ) {
    this.addForm = this.fb.group({
      location: ['', Validators.required],
      name: ['', Validators.required],
      price: [null, [Validators.required, Validators.min(0.01)]]
    });

    this.addLocationForm = this.fb.group({
      name: ['', Validators.required]
    });

    this.editLocationForm = this.fb.group({
      name: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    console.log('Component initialized - loading items...');
    this.loadItems();
    this.loadLocations();
  }

  loadItems(): void {
    this.loadingItems = true;
    this.cdRef.markForCheck(); 
    
    const params: any = {
      page: this.page,
      sort: this.sortField,
      order: this.sortOrder
    };
    if (this.selectedLocation && this.selectedLocation !== 'all') {
      params.location = this.selectedLocation;
    }

    console.log('Loading items with params:', params);

    this.inventoryService.getAll(params).subscribe({
      next: (res) => {
        console.log('Items loaded successfully:', res.items?.length);
        this.items = res.items || [];
        this.total = res.total || 0;
        this.loadingItems = false;
        this.cdRef.markForCheck();
      },
      error: (err) => {
        console.error('Error loading items:', err);
        this.items = [];
        this.total = 0;
        this.loadingItems = false;
        this.cdRef.markForCheck(); 
      }
    });
  }

  loadLocations(): void {
    this.inventoryService.getLocations().subscribe({
      next: (locations: any) => {
        this.locations = locations;
      },
      error: (err) => {
        console.error('Error loading locations:', err);
      }
    });
  }
  openAddModal(): void {
    this.showModal = true;
    this.submitted = false;
    this.error = '';
    this.addForm.reset();
  }

  closeAddModal(): void {
    this.showModal = false;
    this.submitted = false;
    this.error = '';
    this.addForm.reset();
  }
  openStatsModal(): void {
    this.showStatsModal = true;
  }

  closeStatsModal(): void {
    this.showStatsModal = false;
  }

  openLocationManagementModal(): void {
    this.showLocationManagementModal = true;
    this.loadLocations(); 
  }

  closeLocationManagementModal(): void {
    this.showLocationManagementModal = false;
  }
  openAddLocationModal(): void {
    this.showAddLocationModal = true;
    this.error = '';
    this.addLocationForm.reset();
    this.closeLocationManagementModal(); 
  }

  closeAddLocationModal(): void {
    this.showAddLocationModal = false;
    this.error = '';
    this.addLocationForm.reset();
    this.openLocationManagementModal(); 
  }
  openEditLocationModal(location: Location): void {
    this.editingLocation = location;
    this.showEditLocationModal = true;
    this.error = '';
    this.editLocationForm.patchValue({ name: location.name });
    this.closeLocationManagementModal();
  }

  closeEditLocationModal(): void {
    this.showEditLocationModal = false;
    this.editingLocation = null;
    this.error = '';
    this.editLocationForm.reset();
    this.openLocationManagementModal();
  }
  onSubmit(): void {
    this.submitted = true;
    this.error = '';

    if (this.addForm.invalid) {
      return;
    }

    const payload = {
      name: this.addForm.value.name.trim(),
      price: Number(this.addForm.value.price),
      location: this.addForm.value.location
    };

    this.loading = true;
    this.inventoryService.create(payload).subscribe({
      next: (newItem: any) => {
        this.loading = false;
        this.closeAddModal();
        this.loadItems(); 
        this.cdRef.markForCheck();
        console.log('New item added successfully');
      },
      error: (err) => {
        this.loading = false;
        this.error = err?.error?.error ?? 'Failed to add item';
      }
    });
  }

  onAddLocationSubmit(): void {
    if (this.addLocationForm.invalid) return;

    const name = this.addLocationForm.value.name.trim();
    
    this.inventoryService.createLocation({ name }).subscribe({
      next: () => {
        this.closeAddLocationModal();
        this.loadLocations();
        this.loadItems(); 
      },
      error: (err) => {
        this.error = err?.error?.error ?? 'Failed to create location';
      }
    });
  }

  onEditLocationSubmit(): void {
    if (this.editLocationForm.invalid || !this.editingLocation) return;

    const name = this.editLocationForm.value.name.trim();
    
    this.inventoryService.updateLocation(this.editingLocation.id, { name }).subscribe({
      next: () => {
        this.closeEditLocationModal();
        this.loadLocations();
        if (this.selectedLocation === this.editingLocation?.name) {
          this.loadItems();
        }
      },
      error: (err) => {
        this.error = err?.error?.error ?? 'Failed to update location';
      }
    });
  }

  deleteLocation(location: Location): void {
    if (confirm(`Delete location "${location.name}"? This will fail if there are inventory items associated with this location.`)) {
      this.inventoryService.deleteLocation(location.id).subscribe({
        next: () => {
          this.loadLocations();
          if (this.selectedLocation === location.name) {
            this.selectedLocation = 'all';
            this.loadItems();
          }
        },
        error: (err) => {
          alert(err?.error?.error ?? 'Failed to delete location');
        }
      });
    }
  }
  onPageChange(page: number): void {
    this.page = page;
    this.loadItems();
  }

  onLocationChange(): void {
    console.log('Location changed to:', this.selectedLocation);
    this.page = 1;
    this.loadItems();
  }

  onSort(field: string): void {
    if (this.sortField === field) {
      this.sortOrder = this.sortOrder === 'ASC' ? 'DESC' : 'ASC';
    } else {
      this.sortField = field;
      this.sortOrder = 'ASC';
    }
    this.page = 1;
    this.loadItems();
  }

  deleteItem(id: string, name: string): void {
    if (confirm(`Delete "${name}"?`)) {
      this.inventoryService.delete(id).subscribe({
        next: () => {
          this.loadItems(); 
        },
        error: (err) => console.error('Delete error:', err)
      });
    }
  }
}