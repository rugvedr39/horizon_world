import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

export interface NetworkMember {
  id: number;
  name: string;
  username: string;
  level: number;
  created_at: string;
  is_active: number; // 1 for active, 0 for inactive
}

export interface NetworkData {
  upline: NetworkMember | null;
  downline: NetworkMember[];
}

export interface NetworkTreeItem {
  user_id: number;
  upline_id: number;
  level: number;
  depth: number;
  path: string;
  user_name: string;
  username: string;
  phone: string;
}

export interface NetworkStats {
  directReferrals: number;
  totalTeamSize: number;
  currentLevel: number;
  teamEarnings: number;
}

@Injectable({
  providedIn: 'root'
})
export class NetworkService {
  private apiUrl = environment.apiUrl;

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  getUserNetwork(userId: number): Observable<{ success: boolean; data: NetworkData }> {
    return this.http.get<{ success: boolean; data: NetworkData }>(`${this.apiUrl}/users/network/${userId}`);
  }

  getNetworkTree(): Observable<{ success: boolean; networkTree: NetworkTreeItem[] }> {
    return this.http.get<{ success: boolean; networkTree: NetworkTreeItem[] }>(`${this.apiUrl}/earnings/network-tree`);
  }

  getCurrentUserId(): number {
    const user = this.authService.getCurrentUser();
    return user ? user.id : 0;
  }

  getReferralLink(): string {
    const user = this.authService.getCurrentUser();
    if (!user) return '';
    
    return `https://horizonworld.online/auth/register?ref=${user.username}`;
  }

  calculateNetworkStats(downline: NetworkMember[]): NetworkStats {
    const directReferrals = downline.filter(member => member.level === 1).length;
    const totalTeamSize = downline.length;
    const currentLevel = Math.max(...downline.map(member => member.level), 0);
    const teamEarnings = downline.length * 200; // Simplified calculation

    return {
      directReferrals,
      totalTeamSize,
      currentLevel,
      teamEarnings
    };
  }
} 