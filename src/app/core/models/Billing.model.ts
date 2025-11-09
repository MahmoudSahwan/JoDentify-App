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
    status: 'Active' | 'Archived';
}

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

export interface CreateInvoiceItem {
    clinicServiceId: string;
    quantity: number;
    unitPriceOverride?: number;
}

export interface CreateInvoice {
    patientId: string;
    appointmentId?: string;
    issueDate: Date;
    dueDate?: Date;
    notes?: string;
    items: CreateInvoiceItem[];
}

export interface CreatePayment {
    amount: number;
    paymentDate: Date;
    paymentMethod: 'Cash' | 'CreditCard' | 'VodafoneCash' | 'BankTransfer' | 'Other';
    notes?: string;
}
