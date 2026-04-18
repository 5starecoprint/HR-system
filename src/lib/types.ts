export type UserRole = "admin" | "driver";
export type DriverStatus = "active" | "inactive";
export type DayType = "weekday" | "rest_day" | "public_holiday";
export type ClaimType = "fuel" | "toll" | "parking" | "outstation";
export type ClaimStatus = "pending" | "approved" | "rejected";
export type PayrollStatus = "draft" | "finalized";

export interface Driver {
  id: string;
  full_name: string;
  ic_number: string;
  phone: string | null;
  monthly_salary: number;
  epf_number: string | null;
  employment_date: string | null;
  status: DriverStatus;
  user_id: string | null;
  bank_account_number: string | null;
  bank_name: string | null;
  emergency_contact_name: string | null;
  emergency_contact_phone: string | null;
  created_at: string;
}

export interface Attendance {
  id: string;
  driver_id: string;
  date: string;
  clock_in: string | null;
  clock_out: string | null;
  hours_worked: number | null;
  day_type: DayType;
  ot_hours: number;
  created_at: string;
}

export interface Claim {
  id: string;
  driver_id: string;
  claim_month: string;
  type: ClaimType;
  amount: number;
  description: string | null;
  receipt_url: string | null;
  status: ClaimStatus;
  submitted_at: string;
  reviewed_by: string | null;
  reviewed_at: string | null;
}

export interface Payroll {
  id: string;
  driver_id: string;
  pay_month: string;
  basic_salary: number;
  ot_hours: number;
  ot_amount: number;
  gross_pay: number;
  epf_employee: number;
  epf_employer: number;
  socso_employee: number;
  socso_employer: number;
  eis_employee: number;
  eis_employer: number;
  pcb: number;
  net_pay: number;
  status: PayrollStatus;
  payslip_url: string | null;
  finalized_at: string | null;
  created_at: string;
}

export interface PublicHoliday {
  date: string;
  name: string;
}

// Supabase Database schema — matches required format for createServerClient<Database>
export type Database = {
  public: {
    Tables: {
      drivers: {
        Row: Driver;
        Insert: {
          id?: string;
          full_name: string;
          ic_number: string;
          phone?: string | null;
          monthly_salary: number;
          epf_number?: string | null;
          employment_date?: string | null;
          status?: DriverStatus;
          user_id?: string | null;
          bank_account_number?: string | null;
          bank_name?: string | null;
          emergency_contact_name?: string | null;
          emergency_contact_phone?: string | null;
          created_at?: string;
        };
        Update: Partial<Omit<Driver, "id">>;
        Relationships: [];
      };
      attendance: {
        Row: Attendance;
        Insert: {
          id?: string;
          driver_id: string;
          date: string;
          clock_in?: string | null;
          clock_out?: string | null;
          hours_worked?: number | null;
          day_type?: DayType;
          ot_hours?: number;
          created_at?: string;
        };
        Update: Partial<Omit<Attendance, "id">>;
        Relationships: [];
      };
      claims: {
        Row: Claim;
        Insert: {
          id?: string;
          driver_id: string;
          claim_month: string;
          type: ClaimType;
          amount: number;
          description?: string | null;
          receipt_url?: string | null;
          status?: ClaimStatus;
          submitted_at?: string;
          reviewed_by?: string | null;
          reviewed_at?: string | null;
        };
        Update: Partial<Omit<Claim, "id">>;
        Relationships: [];
      };
      payroll: {
        Row: Payroll;
        Insert: {
          id?: string;
          driver_id: string;
          pay_month: string;
          basic_salary: number;
          ot_hours?: number;
          ot_amount?: number;
          gross_pay: number;
          epf_employee?: number;
          epf_employer?: number;
          socso_employee?: number;
          socso_employer?: number;
          eis_employee?: number;
          eis_employer?: number;
          pcb?: number;
          net_pay: number;
          status?: PayrollStatus;
          payslip_url?: string | null;
          finalized_at?: string | null;
          created_at?: string;
        };
        Update: Partial<Omit<Payroll, "id">>;
        Relationships: [];
      };
      public_holidays: {
        Row: PublicHoliday;
        Insert: PublicHoliday;
        Update: Partial<PublicHoliday>;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};

export interface PayrollWithDriver extends Payroll {
  drivers: Driver;
}

export interface AttendanceWithDriver extends Attendance {
  drivers: Driver;
}

export interface ClaimWithDriver extends Claim {
  drivers: Driver;
}
