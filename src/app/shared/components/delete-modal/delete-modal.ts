import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-delete-modal',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './delete-modal.html'
})
export class DeleteModalComponent {
  @Input() title = 'COMMON.DELETE_CONFIRMATION';
  @Input() message = 'COMMON.DELETE_CONFIRMATION_MESSAGE';
  @Input() isDeleting = false;
  
  @Output() confirm = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  onConfirm(): void {
    this.confirm.emit();
  }

  onCancel(): void {
    this.cancel.emit();
  }
}