import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap } from 'rxjs'; 
import { environment } from '../../../environments/environment.prod';

export interface Inventory {
  id: string;
  name: string;
  price: number;
  location: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Location {
  id: string;
  name: string;
}
export interface InventoryStatsResponse {
  stats: InventoryStats[];
  totalCount: number;
  totalPrice: number;
}

export interface InventoryStats {
  location: string;
  count: number;
  totalPrice: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface InventoryStats {
  location: string;
  count: number;
  totalPrice: number;
}

@Injectable({ providedIn: 'root' })
export class InventoryService {
  private apiUrl = `${environment.apiUrl}`;

  constructor(private http: HttpClient) {}

  getAll(params: {
    page?: number;
    location?: string;
    sort?: string;
    order?: string;
  } = {}): Observable<PaginatedResponse<Inventory>> {
    let httpParams = new HttpParams();

    if (params.page) httpParams = httpParams.set('page', params.page.toString());
    if (params.location && params.location !== 'all') {
      httpParams = httpParams.set('location', params.location);
    }
    if (params.sort) httpParams = httpParams.set('sort', params.sort);
    if (params.order) httpParams = httpParams.set('order', params.order);

    console.log('API Call:', `${this.apiUrl}/inventories?${httpParams.toString()}`);

    return this.http.get<PaginatedResponse<Inventory>>(`${this.apiUrl}/inventories`, {
      params: httpParams,
    });
  }

  getLocations(): Observable<Location[]> {
    return this.http.get<Location[]>(`${this.apiUrl}/locations`);
  }

  createLocation(location: { name: string }): Observable<Location> {
    return this.http.post<Location>(`${this.apiUrl}/locations`, location);
  }

  updateLocation(id: string, location: { name: string }): Observable<Location> {
    return this.http.put<Location>(`${this.apiUrl}/locations/${id}`, location);
  }

  deleteLocation(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/locations/${id}`);
  }

 getStats(): Observable<InventoryStatsResponse> {
  const url = `${this.apiUrl}/inventories/stats`;
  console.log('Fetching stats from:', url);
  return this.http.get<InventoryStatsResponse>(url).pipe(
    tap(data => console.log('Stats service response:', data))
  );
}

  create(item: { name: string; price: number; location: string }) {
    return this.http.post(`${this.apiUrl}/inventories`, item);
  }

  delete(id: string) {
    return this.http.delete(`${this.apiUrl}/inventories/${id}`);
  }
}