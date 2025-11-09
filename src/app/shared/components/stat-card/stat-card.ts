import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './stat-card.html',
  styleUrl: './stat-card.scss'
})
export class StatCardComponent {
  @Input() title: string = '';
  @Input() value: string | number | null = null;
  @Input() suffix: string = '';
  @Input() subtitle: string = '';
  @Input() trend: number | null = null;
  /**
   * Optional Angular currency code (e.g. 'EGP', 'USD').
   * If provided the value will be formatted using the currency pipe.
   */
  @Input() currency: string | null = null;
  @Input() isLoading: boolean = true;
}