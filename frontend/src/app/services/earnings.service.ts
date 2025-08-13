import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

export interface EarningsOverview {
  totalEarnings: number;
  thisMonth: number;
  pending: number;
  withdrawn: number;
}

export interface LevelProgress {
  level: number;
  status: string;
  progress: number;
  achieved: number;
  required: number;
  earnings: number;
}

export interface Transaction {
  id: number;
  type: string;
  amount: number;
  description: string;
  date: string;
  status: string;
}

export interface EarningsResponse {
  success: boolean;
  message?: string;
  data: any;
}

export interface LevelTransaction {
  id: number;
  type: string;
  amount: number;
  description: string;
  date: string;
  status: string;
  from_user_name?: string;
  from_username?: string;
  from_phone?: string;
  payment_cycle?: string;
}

export interface LevelTransactionsResponse {
  success: boolean;
  message?: string;
  data: {
    level: number;
    levelDescription: string;
    transactions: LevelTransaction[];
    total: number;
  };
}

export interface LevelTransactionsPaginatedResponse {
  success: boolean;
  message?: string;
  data: {
    level: number;
    levelDescription: string;
    transactions: LevelTransaction[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
    filters: {
      availableCycles: string[];
      statusBreakdown: Array<{ status: string; count: number }>;
      currentStatus: string;
      currentCycle: string;
      search: string;
    };
  };
}

@Injectable({
  providedIn: 'root'
})
export class EarningsService {
  private readonly API_URL = environment.apiUrl;

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  getEarningsOverview(): Observable<EarningsOverview> {
    return this.http.get<EarningsResponse>(
      `${this.API_URL}/earnings/overview`
    )
      .pipe(
        map(response => {
          console.log('Raw API response:', response);
          if (response.success && response.data) {
            // Convert string values to numbers, handling both string and number types
            const totalEarnings = parseFloat(response.data.totalEarnings) || 0;
            const thisMonth = parseFloat(response.data.thisMonth) || 0;
            const pending = parseFloat(response.data.pending) || 0;
            const withdrawn = parseFloat(response.data.withdrawn) || 0;
            
            console.log('Parsed values:', { totalEarnings, thisMonth, pending, withdrawn });
            
            return {
              totalEarnings,
              thisMonth,
              pending,
              withdrawn
            };
          }
          throw new Error(response.message || 'Failed to load earnings overview');
        }),
        catchError(error => {
          console.error('Earnings overview error:', error);
          // Don't fallback to mock data, throw the error instead
          return throwError(() => error);
        })
      );
  }

  getLevelProgress(): Observable<LevelProgress[]> {
    return this.http.get<EarningsResponse>(
      `${this.API_URL}/earnings/level-progress`
    )
      .pipe(
        map(response => {
          if (response.success && response.data) {
            return response.data.map((level: any) => ({
              level: level.level,
              status: level.status,
              progress: level.progress || 0,
              achieved: level.achieved || 0,
              required: level.required || 0,
              earnings: level.earnings || 0
            }));
          }
          throw new Error(response.message || 'Failed to load level progress');
        }),
        catchError(error => {
          console.error('Level progress error:', error);
          // Fallback to mock data
          return this.getMockLevelProgress();
        })
      );
  }

  getLevelTransactions(level: number): Observable<LevelTransactionsResponse> {
    return this.http.get<LevelTransactionsResponse>(
      `${this.API_URL}/earnings/level/${level}/transactions`
    )
      .pipe(
        catchError(error => {
          console.error(`Level ${level} transactions error:`, error);
          throw error;
        })
      );
  }

  getLevelTransactionsPaginated(
    level: number, 
    page: number = 1, 
    limit: number = 20, 
    status: string = 'all', 
    cycle: string = 'all', 
    search: string = ''
  ): Observable<LevelTransactionsPaginatedResponse> {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      status: status,
      cycle: cycle,
      search: search
    });

    return this.http.get<LevelTransactionsPaginatedResponse>(
      `${this.API_URL}/earnings/level/${level}/transactions/paginated?${params}`
    )
      .pipe(
        catchError(error => {
          console.error(`Level ${level} transactions (paginated) error:`, error);
          throw error;
        })
      );
  }

  getTransactionHistory(page: number = 1, limit: number = 10): Observable<{ transactions: Transaction[], total: number }> {
    return this.http.get<EarningsResponse>(
      `${this.API_URL}/earnings/transactions?page=${page}&limit=${limit}`
    )
      .pipe(
        map(response => {
          if (response.success && response.data) {
            const transactions = response.data.transactions || [];
            const total = response.data.pagination?.total || transactions.length;
            
            return { 
              transactions: transactions.map((tx: any) => ({
                id: tx.id,
                type: tx.type,
                amount: tx.amount,
                description: tx.description,
                date: tx.date,
                status: tx.status
              })), 
              total 
            };
          }
          throw new Error(response.message || 'Failed to load transaction history');
        }),
        catchError(error => {
          console.error('Transaction history error:', error);
          // Fallback to mock data
          return this.getMockTransactions().pipe(
            map(transactions => ({ transactions, total: transactions.length }))
          );
        })
      );
  }

  // Mock data for development
  getMockEarningsOverview(): Observable<EarningsOverview> {
    return new Observable(observer => {
      setTimeout(() => {
        observer.next({
          totalEarnings: 0,
          thisMonth: 0,
          pending: 0,
          withdrawn: 0
        });
        observer.complete();
      }, 500);
    });
  }

  getMockLevelProgress(): Observable<LevelProgress[]> {
    return new Observable(observer => {
      setTimeout(() => {
        const levels: LevelProgress[] = [
          { level: 1, status: 'Pending', progress: 0, achieved: 0, required: 3, earnings: 200 },
          { level: 2, status: 'Pending', progress: 0, achieved: 0, required: 9, earnings: 300 },
          { level: 3, status: 'Pending', progress: 0, achieved: 0, required: 27, earnings: 500 },
          { level: 4, status: 'Pending', progress: 0, achieved: 0, required: 81, earnings: 1000 },
          { level: 5, status: 'Pending', progress: 0, achieved: 0, required: 243, earnings: 2000 }
        ];
        observer.next(levels);
        observer.complete();
      }, 500);
    });
  }

  getMockTransactions(): Observable<Transaction[]> {
    return new Observable(observer => {
      setTimeout(() => {
        const transactions: Transaction[] = [
          {
            id: 1,
            type: 'direct_referral',
            amount: 200,
            description: 'Direct Referral Bonus',
            date: new Date().toISOString(),
            status: 'completed'
          },
          {
            id: 2,
            type: 'upline_bonus',
            amount: 300,
            description: 'Upline Bonus',
            date: new Date().toISOString(),
            status: 'pending'
          }
        ];
        observer.next(transactions);
        observer.complete();
      }, 500);
    });
  }
} 