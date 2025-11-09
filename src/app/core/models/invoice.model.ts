// المسار: E:\JoDentify-App\src\app\core\models\invoice.model.ts

// --- 1. موديل العرض (اللي بنعرضه في الجدول) ---
export interface Invoice {
  id: string;
  patientId: string;
  patientName: string;
  issueDate: string;
  dueDate: string;
  totalAmount: number;
  amountPaid: number;
  status: string; 
}

// --- 2. موديل إنشاء "بند" (Item DTO) ---
export interface CreateInvoiceItemDto {
  ClinicServiceId: string; 
  quantity: number;
  unitPriceOverride?: number | null; 
}

// --- 3. موديل إنشاء "فاتورة" (Invoice DTO) ---
export interface CreateInvoiceDto {
  patientId: string;
  appointmentId?: string | null; 
  issueDate: string; // ISO string
  dueDate?: string | null; 
  notes: string;
  items: CreateInvoiceItemDto[];
  amountPaid: number;
  status: number; 
}

// --- (جديد) 4. موديل "البند" اللي راجع من السيرفر ---
export interface InvoiceItemResponseDto {
  clinicServiceId: string;
  itemName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

// --- (جديد) 5. موديل "الفاتورة" اللي راجعة من السيرفر ---
export interface InvoiceResponseDto {
  id: string;
  patientId: string;
  patientName: string;
  issueDate: string; // ISO string
  dueDate: string | null; // ISO string
  
  // --- (هنا التصليح اللي بيطابق الباك إند) ---
  status: number; // (لازم تكون "number")
  // --- (نهاية التصليح) ---

  amountPaid: number;
  totalAmount: number;
  amountDue: number;
  notes: string;
  invoiceItems: InvoiceItemResponseDto[]; 
}