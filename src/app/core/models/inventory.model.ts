export interface Inventory {
  id: string;
  name: string;
  price: number;
  location: string;
  createdAt?: string;
  updatedAt?: string;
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