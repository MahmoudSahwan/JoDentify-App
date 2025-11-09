import { Injectable, OnDestroy, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';

// Supported themes at module level
const themes = ['light', 'dark', 'system'] as const;
type Theme = typeof themes[number];

@Injectable({
  providedIn: 'root'
})
export class ThemeService implements OnDestroy {
  private mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  private storedTheme = localStorage.getItem('theme');

  // Current theme signal
  private _theme = signal<Theme>(
    (this.storedTheme as Theme) || 'system'
  );
  
  // Public observable of the current theme
  public theme$ = toObservable(this._theme);

  // Whether dark mode is active (based on theme and system preference)
  private _isDark = signal<boolean>(
    this._theme() === 'dark' || 
    (this._theme() === 'system' && this.mediaQuery.matches)
  );

  // Public observable of dark mode state
  public isDark$ = toObservable(this._isDark);

  constructor() {
    // Apply initial theme
    this.applyTheme();

    // Listen for system theme changes
    this.mediaQuery.addEventListener('change', this.handleSystemThemeChange);
  }

  ngOnDestroy(): void {
    this.mediaQuery.removeEventListener('change', this.handleSystemThemeChange);
  }

  private handleSystemThemeChange = (e: MediaQueryListEvent) => {
    if (this._theme() === 'system') {
      this._isDark.set(e.matches);
      this.applyTheme();
    }
  };

  public getTheme(): Theme {
    return this._theme();
  }

  public setTheme(theme: Theme): void {
    if (!themes.includes(theme)) return;

    this._theme.set(theme);
    localStorage.setItem('theme', theme);

    // Update dark mode state
    this._isDark.set(
      theme === 'dark' || 
      (theme === 'system' && this.mediaQuery.matches)
    );

    this.applyTheme();
  }

  private applyTheme(): void {
    if (this._isDark()) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }
}