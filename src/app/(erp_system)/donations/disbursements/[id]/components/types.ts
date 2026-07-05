export interface DonorBrief {
  id: string;
  name: string;
}

export interface DonationBrief {
  id: string;
  donor: DonorBrief | null;
}

export interface DonationDetailBrief {
  id: string;
  category: string;
}

export interface DonationSchedule {
  id: string;
  targetMonth: number;
  targetYear: number;
  donationDetail: DonationDetailBrief | null;
  donation: DonationBrief | null;
}

export interface DisbursementLine {
  id: string;
  doneeId: string;
  amount: number;
  status: string;
  donee: { id: string; name: string } | null;
  donationSchedules: DonationSchedule[];
}

export interface JournalEntryBrief {
  id: string;
  entryNo: string;
}

export interface DisbursementBatch {
  id: string;
  batchNo: string;
  totalAmount: number;
  disbursementDate: string;
  paymentMethod: string;
  status: string;
  version: number;
  lines?: DisbursementLine[];     // populated in detail view
  journalEntries?: JournalEntryBrief[];  // populated in detail view
  _count?: { lines: number };     // populated in list view
}

export interface DoneeOption {
  id: string;
  name: string;
}

export interface Company {
  id: string;
  name: string;
  address: string | null;
  phone: string | null;
  email: string | null;
}

export interface EditFormState {
  doneeId: string;
  amount: string;
}

export interface EditState {
  editingLineId: string | null;
  editForm: EditFormState;
  justSavedId: string | null;
  onEditClick: (line: DisbursementLine) => void;
  onFieldChange: (field: keyof EditFormState, value: string) => void;
  onSave: () => void;
  onCancel: () => void;
}
