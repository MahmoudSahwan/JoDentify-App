import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';
import { MobileNavComponent } from './layout/mobile-nav';
import { ToastComponent } from './shared/components/toast/toast.component';

// --- (جديد) 1. شيلنا كل حاجة ليها علاقة بـ lucide-angular ---

@Component({
  selector: 'app-root',
  standalone: true, 
  imports: [
    RouterOutlet,
    TranslateModule,
    CommonModule,
    MobileNavComponent,
    ToastComponent,

    // --- (جديد) 2. شيلنا المكتبة من هنا ---
  ],
  templateUrl: './app.html', 
  styleUrl: './app.scss' 
})
export class App { 
  protected readonly title = signal('JoDentify-App');

  constructor(private translate: TranslateService) {
    translate.setDefaultLang('ar');
    translate.use('ar'); 
  }
}