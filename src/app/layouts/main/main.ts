import { Component, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ThemeService } from '../../core/services/theme';

@Component({
  selector: 'app-main',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    TranslateModule,
    CommonModule
  ],
  templateUrl: './main.html',
  styleUrl: './main.scss'
})
export class MainLayoutComponent implements OnDestroy {
  private themeService = inject(ThemeService);
  private translateService = inject(TranslateService);

  // Theme states from service
  public currentTheme = this.themeService.getTheme();
  public isDark = false;

  // Available languages
  public languages = ['en', 'ar'];
  public currentLang = this.translateService.currentLang || 'en';

  // mobile overlay open state
  public sidebarOpen = false;

  // desktop collapsed (icon-only) state persisted in localStorage
  public collapsed = localStorage.getItem('sidebar.collapsed') === 'true';

  constructor() {
    // Subscribe to dark mode changes
    this.themeService.isDark$.subscribe(
      isDark => this.isDark = isDark
    );

    // Initialize language
    this.translateService.use(this.currentLang);
    // Set initial dir
    document.dir = this.currentLang === 'ar' ? 'rtl' : 'ltr';
  }

  private previousActiveElement: HTMLElement | null = null;

  // Keydown handler bound so we can add/remove listener
  private handleKeydown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      // close overlay/sidebar on Escape
      this.closeSidebar();
      return;
    }

    if (e.key === 'Tab' && this.sidebarOpen) {
      // trap focus inside sidebar when overlay is open
      const sidebar = document.querySelector('.sidebar') as HTMLElement | null;
      if (!sidebar) return;
      const focusable = Array.from(sidebar.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )).filter((el) => el.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  toggleSidebar(open?: boolean) {
    if (typeof open === 'boolean') {
      open ? this.openSidebar() : this.closeSidebar();
    } else {
      this.sidebarOpen ? this.closeSidebar() : this.openSidebar();
    }
  }

  openSidebar() {
    this.previousActiveElement = document.activeElement as HTMLElement | null;
    this.sidebarOpen = true;
    // focus first focusable element inside sidebar after it opens
    setTimeout(() => {
      const sidebar = document.querySelector('.sidebar') as HTMLElement | null;
      if (sidebar) {
        const first = sidebar.querySelector<HTMLElement>('a, button, [tabindex]:not([tabindex="-1"])');
        first?.focus();
      }
    }, 50);
    document.addEventListener('keydown', this.handleKeydown);
  }

  closeSidebar() {
    this.sidebarOpen = false;
    document.removeEventListener('keydown', this.handleKeydown);
    // restore focus
    setTimeout(() => this.previousActiveElement?.focus(), 50);
  }

  toggleCollapsed() {
    this.collapsed = !this.collapsed;
    try {
      localStorage.setItem('sidebar.collapsed', this.collapsed ? 'true' : 'false');
    } catch {
      // ignore storage errors
    }
  }

  ngOnDestroy(): void {
    document.removeEventListener('keydown', this.handleKeydown);
  }

  // Theme toggle handlers
  toggleTheme() {
    const currentTheme = this.themeService.getTheme();
    if (currentTheme === 'light') {
      this.themeService.setTheme('dark');
    } else if (currentTheme === 'dark') {
      this.themeService.setTheme('system');
    } else {
      this.themeService.setTheme('light');
    }
    this.currentTheme = this.themeService.getTheme();
  }

  // Language toggle
  toggleLanguage() {
    const nextLang = this.currentLang === 'en' ? 'ar' : 'en';
    this.translateService.use(nextLang);
    this.currentLang = nextLang;
    // Update document dir for RTL support
    document.dir = nextLang === 'ar' ? 'rtl' : 'ltr';
  }
}