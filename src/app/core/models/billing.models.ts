import { InvoiceStatus } from "./invoice-status.enum";
import { PaymentMethod } from "./payment-method.enum";
import { ServiceStatus } from "./service-status.enum";

// --- Services ---
export interface ClinicService {
    id: string;
    name: string;
    description: string;
    price: number;
    status: string;
}

export interface CreateUpdateClinicService {
    name: string;
    description: string;
    price: number;
    status: ServiceStatus;
}

// --- Invoices & Payments ---
export interface InvoiceItem {
    id: string;
    itemName: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
}

export interface PaymentTransaction {
    id: string;
    amount: number;
    paymentDate: Date;
    paymentMethod: string;
    notes: string;
}

export interface Invoice {
    id: string;
    patientId: string;
    patientName: string;
    appointmentId: string | null;
    totalAmount: number;
    amountPaid: number;
    amountDue: number;
    issueDate: Date;
    dueDate: Date | null;
    status: string;
    notes: string;
    invoiceItems: InvoiceItem[];
    paymentTransactions: PaymentTransaction[];
}

// --- DTOs (Data Transfer Objects) ---
export interface CreateInvoiceItemDto {
    clinicServiceId: string;
    quantity: number;
    unitPriceOverride?: number;
}

export interface CreateInvoiceDto {
    patientId: string;
    appointmentId?: string;
    issueDate: Date;
    notes?: string;
    items: CreateInvoiceItemDto[];
}

export interface CreatePaymentDto {
    amount: number;
    paymentDate: Date;
    paymentMethod: PaymentMethod;
    notes?: string;
}