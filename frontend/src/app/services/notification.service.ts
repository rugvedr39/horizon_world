import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface Notification {
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  duration?: number;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notificationSubject = new BehaviorSubject<Notification | null>(null);
  public notification$ = this.notificationSubject.asObservable();

  show(notification: Notification): void {
    this.notificationSubject.next(notification);
    
    if (notification.duration) {
      setTimeout(() => {
        this.clear();
      }, notification.duration);
    }
  }

  clear(): void {
    this.notificationSubject.next(null);
  }

  showPaymentRequired(): void {
    this.show({
      type: 'warning',
      message: 'Please complete all 3 payments to access this feature. You will be redirected to the payment page.',
      duration: 5000
    });
  }

  showPaymentCompleted(): void {
    this.show({
      type: 'success',
      message: 'All payments completed! Your account is now activated.',
      duration: 3000
    });
  }
} 