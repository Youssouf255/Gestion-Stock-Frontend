import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface Product {
  id: number;
  name: string;
  product_id: string;
  category_id: number;
  supplier_id: number;
  buying_price: number;
  selling_price: number;
  quantity: number;
  opening_stock: number;
  remaining_stock: number;
  on_the_way: number;
  unit: string;
  expiry_date: string;
  threshold_value: number;
  image?: string;
  category?: Category;
  supplier?: Supplier;
  availability?: string;
}

export interface Supplier {
  id: number;
  name: string;
  email: string;
  phone: string;
  product: string;
  category?: string;
  return_policy: 'taking_return' | 'not_taking_return';
  on_the_way: number;
  image?: string;
}

export interface Category {
  id: number;
  name: string;
  description?: string;
  products_count?: number;
}

export interface Store {
  id: number;
  store_name: string;
  branch_name: string;
  address: string;
  city: string;
  pincode: string;
  phone_number: string;
}

export interface Order {
  id: number;
  product_id: number;
  supplier_id: number;
  store_id: number;
  order_id: string;
  order_value: number;
  quantity: number;
  unit: string;
  buying_price: number;
  expected_delivery: string;
  status: 'confirmed' | 'delayed' | 'out_for_delivery' | 'returned';
  notify_on_delivery: boolean;
  product?: Product;
  supplier?: Supplier;
  store?: Store;
}

export interface DashboardStats {
  overview: {
    total_profit: number;
    revenue: number;
    sales: number;
    net_purchase_value: number;
    net_sales_value: number;
    mom_profit: number;
    yoy_profit: number;
  };
  inventory: {
    categories: number;
    total_products: number;
    low_stocks: number;
    on_the_way: number;
  };
  orders: {
    total_orders: number;
    total_received: number;
    total_returned: number;
    on_the_way: number;
  };
  suppliers: {
    total_suppliers: number;
    taking_return: number;
    not_taking_return: number;
  };
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = 'http://localhost:8000/api';
  private useMockData = false; // Utiliser l'API Laravel

  constructor(private http: HttpClient) { }

  private getHeaders() {
    return {
      'Accept': 'application/json',
      'Content-Type': 'application/json'
    };
  }

  // Données de test
  private mockDashboardStats: DashboardStats = {
    overview: {
      total_profit: 15420.50,
      revenue: 25800.00,
      sales: 145,
      net_purchase_value: 10379.50,
      net_sales_value: 25800.00,
      mom_profit: 12.5,
      yoy_profit: 8.3
    },
    inventory: {
      categories: 8,
      total_products: 156,
      low_stocks: 12,
      on_the_way: 25
    },
    orders: {
      total_orders: 89,
      total_received: 64,
      total_returned: 3,
      on_the_way: 22
    },
    suppliers: {
      total_suppliers: 15,
      taking_return: 8,
      not_taking_return: 7
    }
  };

  private mockSuppliers: Supplier[] = [
    {
      id: 1,
      name: 'Richard Martin',
      email: 'richard.martin@email.com',
      phone: '+1234567890',
      product: 'Electronics',
      return_policy: 'taking_return',
      on_the_way: 13
    },
    {
      id: 2,
      name: 'Tom Homan',
      email: 'tom.homan@email.com',
      phone: '+1234567891',
      product: 'Clothing',
      return_policy: 'not_taking_return',
      on_the_way: 12
    },
    {
      id: 3,
      name: 'Veandir',
      email: 'veandir@email.com',
      phone: '+1234567892',
      product: 'Sports',
      return_policy: 'taking_return',
      on_the_way: 9
    },
    {
      id: 4,
      name: 'Charin',
      email: 'charin@email.com',
      phone: '+1234567893',
      product: 'Home & Garden',
      return_policy: 'not_taking_return',
      on_the_way: 7
    },
    {
      id: 5,
      name: 'Hoffman',
      email: 'hoffman@email.com',
      phone: '+1234567894',
      product: 'Books',
      return_policy: 'taking_return',
      on_the_way: 5
    },
    {
      id: 6,
      name: 'Fainden Juke',
      email: 'fainden@email.com',
      phone: '+1234567895',
      product: 'Automotive',
      return_policy: 'not_taking_return',
      on_the_way: 3
    },
    {
      id: 7,
      name: 'Martin',
      email: 'martin@email.com',
      phone: '+1234567896',
      product: 'Health & Beauty',
      return_policy: 'taking_return',
      on_the_way: 8
    },
    {
      id: 8,
      name: 'Joe Nike',
      email: 'joe.nike@email.com',
      phone: '+1234567897',
      product: 'Sports Equipment',
      return_policy: 'not_taking_return',
      on_the_way: 15
    },
    {
      id: 9,
      name: 'Dender Luke',
      email: 'dender@email.com',
      phone: '+1234567898',
      product: 'Fashion',
      return_policy: 'taking_return',
      on_the_way: 6
    }
  ];

  private mockProducts: any = {
    data: [
      {
        id: 1,
        name: 'Smartphone Samsung',
        product_id: 'PROD-001',
        category_id: 1,
        buying_price: 450.00,
        selling_price: 650.00,
        quantity: 50,
        remaining_stock: 35,
        unit: 'pièce',
        threshold_value: 5,
        category: { id: 1, name: 'Électronique' }
      },
      {
        id: 2,
        name: 'T-shirt Nike',
        product_id: 'PROD-002',
        category_id: 2,
        buying_price: 15.00,
        selling_price: 25.00,
        quantity: 100,
        remaining_stock: 8,
        unit: 'pièce',
        threshold_value: 10,
        category: { id: 2, name: 'Vêtements' }
      },
      {
        id: 3,
        name: 'Lait UHT',
        product_id: 'PROD-003',
        category_id: 3,
        buying_price: 1.20,
        selling_price: 1.80,
        quantity: 200,
        remaining_stock: 45,
        unit: 'L',
        threshold_value: 20,
        category: { id: 3, name: 'Alimentaire' }
      }
    ]
  };

  private mockCategories: Category[] = [
    { id: 1, name: 'Électronique' },
    { id: 2, name: 'Vêtements' },
    { id: 3, name: 'Alimentaire' },
    { id: 4, name: 'Livres' },
    { id: 5, name: 'Sports' }
  ];

  // Dashboard
  getDashboardStats(): Observable<DashboardStats> {
    if (this.useMockData) {
      return new Observable(observer => {
        setTimeout(() => {
          observer.next(this.mockDashboardStats);
          observer.complete();
        }, 500); // Simuler un délai réseau
      });
    }
    return this.http.get<DashboardStats>(`${this.apiUrl}/dashboard/stats`);
  }

  getBestSellingCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.apiUrl}/dashboard/best-selling-categories`);
  }

  getBestSellingProducts(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/dashboard/best-selling-products`);
  }

  getSalesChart(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/dashboard/sales-chart`);
  }

  // Products
  getProducts(params?: any): Observable<any> {
    if (this.useMockData) {
      return new Observable(observer => {
        setTimeout(() => {
          observer.next(this.mockProducts);
          observer.complete();
        }, 300);
      });
    }
    return this.http.get<any>(`${this.apiUrl}/products`, { params });
  }

  getProduct(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/products/${id}`);
  }

  createProduct(product: any): Observable<Product> {
    // Si product est un FormData (avec image), envoyer tel quel
    if (product instanceof FormData) {
      return this.http.post<Product>(`${this.apiUrl}/products`, product);
    }
    // Sinon, envoyer en JSON
    return this.http.post<Product>(`${this.apiUrl}/products`, product, {
      headers: this.getHeaders()
    });
  }

  updateProduct(id: number, product: FormData): Observable<Product> {
    return this.http.post<Product>(`${this.apiUrl}/products/${id}`, product);
  }

  deleteProduct(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/products/${id}`);
  }

  getLowStockProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.apiUrl}/products/low-stock`);
  }

  // Suppliers
  getSuppliers(params?: any): Observable<any> {
    if (this.useMockData) {
      return new Observable(observer => {
        setTimeout(() => {
          observer.next(this.mockSuppliers);
          observer.complete();
        }, 300);
      });
    }
    
    return this.http.get<any>(`${this.apiUrl}/suppliers`, { 
      params, 
      headers: this.getHeaders() 
    });
  }

  getSupplier(id: number): Observable<Supplier> {
    if (this.useMockData) {
      return new Observable(observer => {
        setTimeout(() => {
          const supplier = this.mockSuppliers.find(s => s.id === id);
          observer.next(supplier!);
          observer.complete();
        }, 300);
      });
    }
    return this.http.get<Supplier>(`${this.apiUrl}/suppliers/${id}`);
  }

  addSupplier(supplier: any): Observable<Supplier> {
    if (this.useMockData) {
      return new Observable(observer => {
        setTimeout(() => {
          const newSupplier: Supplier = {
            id: this.mockSuppliers.length + 1,
            name: supplier.name,
            email: supplier.email || '',
            phone: supplier.phone,
            product: supplier.product,
            return_policy: supplier.return_policy,
            on_the_way: supplier.on_the_way || 0
          };
          this.mockSuppliers.push(newSupplier);
          observer.next(newSupplier);
          observer.complete();
        }, 300);
      });
    }
    
    console.log('API Service: Adding supplier with headers:', this.getHeaders());
    console.log('API Service: Supplier data:', supplier);
    
    return this.http.post<Supplier>(`${this.apiUrl}/suppliers`, supplier, { 
      headers: this.getHeaders() 
    });
  }

  updateSupplier(id: number, supplier: any): Observable<Supplier> {
    if (this.useMockData) {
      return new Observable(observer => {
        setTimeout(() => {
          const index = this.mockSuppliers.findIndex(s => s.id === id);
          if (index !== -1) {
            this.mockSuppliers[index] = { ...this.mockSuppliers[index], ...supplier };
            observer.next(this.mockSuppliers[index]);
          }
          observer.complete();
        }, 300);
      });
    }
    return this.http.put<Supplier>(`${this.apiUrl}/suppliers/${id}`, supplier);
  }

  deleteSupplier(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/suppliers/${id}`);
  }

  // Orders
  getOrders(params?: any): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/orders`, { params });
  }

  getOrder(id: number): Observable<Order> {
    return this.http.get<Order>(`${this.apiUrl}/orders/${id}`);
  }

  createOrder(order: any): Observable<Order> {
    return this.http.post<Order>(`${this.apiUrl}/orders`, order);
  }

  updateOrder(id: number, order: any): Observable<Order> {
    return this.http.put<Order>(`${this.apiUrl}/orders/${id}`, order);
  }

  deleteOrder(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/orders/${id}`);
  }

  // Stores
  getStores(): Observable<Store[]> {
    return this.http.get<Store[]>(`${this.apiUrl}/stores`);
  }

  getStore(id: number): Observable<Store> {
    return this.http.get<Store>(`${this.apiUrl}/stores/${id}`);
  }

  createStore(store: any): Observable<Store> {
    return this.http.post<Store>(`${this.apiUrl}/stores`, store);
  }

  updateStore(id: number, store: any): Observable<Store> {
    return this.http.put<Store>(`${this.apiUrl}/stores/${id}`, store);
  }

  deleteStore(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/stores/${id}`);
  }

  // Categories
  getCategories(): Observable<Category[]> {
    if (this.useMockData) {
      return new Observable(observer => {
        setTimeout(() => {
          observer.next(this.mockCategories);
          observer.complete();
        }, 200);
      });
    }
    return this.http.get<Category[]>(`${this.apiUrl}/categories`);
  }

  getCategory(id: number): Observable<Category> {
    return this.http.get<Category>(`${this.apiUrl}/categories/${id}`);
  }

  createCategory(category: any): Observable<Category> {
    return this.http.post<Category>(`${this.apiUrl}/categories`, category, {
      headers: this.getHeaders()
    });
  }

  updateCategory(id: number, category: any): Observable<Category> {
    return this.http.put<Category>(`${this.apiUrl}/categories/${id}`, category, {
      headers: this.getHeaders()
    });
  }

  deleteCategory(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/categories/${id}`, {
      headers: this.getHeaders()
    });
  }

  // Inventory Stats
  getInventoryStats(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/dashboard/inventory-stats`);
  }

  // Orders Stats
  getOrdersStats(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/dashboard/orders-stats`);
  }
}

