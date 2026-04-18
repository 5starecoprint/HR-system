import type { Driver, Attendance, DayType } from "./types";

// Malaysia Employment Act: hourly rate based on 26 working days
export function hourlyRate(monthlySalary: number): number {
  return monthlySalary / 26 / 8;
}

export function dailyRate(monthlySalary: number): number {
  return monthlySalary / 26;
}

export function calcOtAmount(
  monthlySalary: number,
  attendance: Attendance[]
): { otHours: number; otAmount: number } {
  let otHours = 0;
  let otAmount = 0;
  const hr = hourlyRate(monthlySalary);
  const dr = dailyRate(monthlySalary);

  for (const a of attendance) {
    if ((a.hours_worked ?? 0) <= 0) continue;
    const hw = a.hours_worked ?? 0;

    if (a.day_type === "weekday") {
      const ot = Math.max(0, hw - 8);
      otHours += ot;
      otAmount += ot * hr * 1.5;
    } else if (a.day_type === "rest_day") {
      // Full rest day worked → 2× daily rate
      otHours += hw;
      otAmount += dr * 2;
    } else if (a.day_type === "public_holiday") {
      // PH: base day already included in monthly salary, extra 2× daily rate
      otHours += hw;
      otAmount += dr * 2;
    }
  }

  return { otHours: Math.round(otHours * 100) / 100, otAmount: Math.round(otAmount * 100) / 100 };
}

// EPF contribution lookup
export function calcEpf(grossPay: number, salary: number) {
  const employee = Math.round(grossPay * 0.11 * 100) / 100;
  const employerRate = salary <= 5000 ? 0.13 : 0.12;
  const employer = Math.round(grossPay * employerRate * 100) / 100;
  return { employee, employer };
}

// SOCSO lookup table (simplified bands, subject wage capped at RM5,000)
// Source: SOCSO contribution table 2024
const SOCSO_TABLE = [
  { max: 30, ee: 0.4, er: 1.1 },
  { max: 50, ee: 0.6, er: 1.65 },
  { max: 70, ee: 0.8, er: 2.2 },
  { max: 100, ee: 1.1, er: 3.05 },
  { max: 140, ee: 1.5, er: 4.15 },
  { max: 200, ee: 2.1, er: 5.9 },
  { max: 300, ee: 3.1, er: 8.7 },
  { max: 400, ee: 4.1, er: 11.45 },
  { max: 500, ee: 5.15, er: 14.35 },
  { max: 600, ee: 6.15, er: 17.15 },
  { max: 700, ee: 7.15, er: 19.95 },
  { max: 800, ee: 8.2, er: 22.9 },
  { max: 900, ee: 9.2, er: 25.7 },
  { max: 1000, ee: 10.2, er: 28.5 },
  { max: 1100, ee: 11.25, er: 31.4 },
  { max: 1200, ee: 12.25, er: 34.2 },
  { max: 1300, ee: 13.25, er: 37.0 },
  { max: 1400, ee: 14.25, er: 39.8 },
  { max: 1500, ee: 15.3, er: 42.7 },
  { max: 1600, ee: 16.3, er: 45.5 },
  { max: 1700, ee: 17.3, er: 48.3 },
  { max: 1800, ee: 18.3, er: 51.1 },
  { max: 1900, ee: 19.35, er: 54.0 },
  { max: 2000, ee: 20.35, er: 56.8 },
  { max: 2100, ee: 21.35, er: 59.6 },
  { max: 2200, ee: 22.35, er: 62.4 },
  { max: 2300, ee: 23.4, er: 65.35 },
  { max: 2400, ee: 24.4, er: 68.15 },
  { max: 2500, ee: 25.4, er: 70.95 },
  { max: 2600, ee: 26.4, er: 73.75 },
  { max: 2700, ee: 27.45, er: 76.65 },
  { max: 2800, ee: 28.45, er: 79.45 },
  { max: 2900, ee: 29.45, er: 82.25 },
  { max: 3000, ee: 30.45, er: 85.05 },
  { max: 3100, ee: 31.5, er: 87.95 },
  { max: 3200, ee: 32.5, er: 90.75 },
  { max: 3300, ee: 33.5, er: 93.55 },
  { max: 3400, ee: 34.5, er: 96.35 },
  { max: 3500, ee: 35.55, er: 99.25 },
  { max: 3600, ee: 36.55, er: 102.05 },
  { max: 3700, ee: 37.55, er: 104.85 },
  { max: 3800, ee: 38.55, er: 107.65 },
  { max: 3900, ee: 39.6, er: 110.55 },
  { max: 4000, ee: 40.6, er: 113.35 },
  { max: 4100, ee: 41.6, er: 116.15 },
  { max: 4200, ee: 42.6, er: 118.95 },
  { max: 4300, ee: 43.65, er: 121.85 },
  { max: 4400, ee: 44.65, er: 124.65 },
  { max: 4500, ee: 45.65, er: 127.45 },
  { max: 4600, ee: 46.65, er: 130.25 },
  { max: 4700, ee: 47.7, er: 133.15 },
  { max: 4800, ee: 48.7, er: 135.95 },
  { max: 4900, ee: 49.7, er: 138.75 },
  { max: 5000, ee: 50.7, er: 141.55 },
];

export function calcSocso(grossPay: number) {
  if (grossPay > 5000) {
    // Only EIS applicable, not full SOCSO for employee
    return { employee: 0, employer: 0 };
  }
  const band = SOCSO_TABLE.find((b) => grossPay <= b.max) ?? SOCSO_TABLE[SOCSO_TABLE.length - 1];
  return { employee: band.ee, employer: band.er };
}

// EIS: 0.4% each, capped at RM86.65/month
export function calcEis(grossPay: number) {
  const cap = 86.65;
  const employee = Math.min(Math.round(grossPay * 0.004 * 100) / 100, cap);
  const employer = Math.min(Math.round(grossPay * 0.004 * 100) / 100, cap);
  return { employee, employer };
}

// PCB (Monthly Tax Deduction) — simplified annualised method for resident individual
// No spouse/children deductions (kept simple; boss can adjust)
export function calcPcb(grossMonthly: number): number {
  const annualIncome = grossMonthly * 12;

  // Standard personal relief: RM9,000
  const personalRelief = 9000;
  const chargeableIncome = Math.max(0, annualIncome - personalRelief);

  let annualTax = 0;
  if (chargeableIncome <= 5000) {
    annualTax = 0;
  } else if (chargeableIncome <= 20000) {
    annualTax = (chargeableIncome - 5000) * 0.01;
  } else if (chargeableIncome <= 35000) {
    annualTax = 150 + (chargeableIncome - 20000) * 0.03;
  } else if (chargeableIncome <= 50000) {
    annualTax = 600 + (chargeableIncome - 35000) * 0.08;
  } else if (chargeableIncome <= 70000) {
    annualTax = 1800 + (chargeableIncome - 50000) * 0.13;
  } else if (chargeableIncome <= 100000) {
    annualTax = 4400 + (chargeableIncome - 70000) * 0.21;
  } else if (chargeableIncome <= 250000) {
    annualTax = 10700 + (chargeableIncome - 100000) * 0.24;
  } else if (chargeableIncome <= 400000) {
    annualTax = 46700 + (chargeableIncome - 250000) * 0.245;
  } else if (chargeableIncome <= 600000) {
    annualTax = 83450 + (chargeableIncome - 400000) * 0.25;
  } else if (chargeableIncome <= 1000000) {
    annualTax = 133450 + (chargeableIncome - 600000) * 0.26;
  } else if (chargeableIncome <= 2000000) {
    annualTax = 237450 + (chargeableIncome - 1000000) * 0.28;
  } else {
    annualTax = 517450 + (chargeableIncome - 2000000) * 0.3;
  }

  return Math.round((annualTax / 12) * 100) / 100;
}

export function calcFullPayroll(driver: Driver, attendance: Attendance[]) {
  const { otHours, otAmount } = calcOtAmount(driver.monthly_salary, attendance);
  const grossPay = driver.monthly_salary + otAmount;

  const epf = calcEpf(grossPay, driver.monthly_salary);
  const socso = calcSocso(grossPay);
  const eis = calcEis(grossPay);
  const pcb = calcPcb(grossPay);

  const totalEmployeeDeductions = epf.employee + socso.employee + eis.employee + pcb;
  const netPay = Math.round((grossPay - totalEmployeeDeductions) * 100) / 100;

  return {
    basicSalary: driver.monthly_salary,
    otHours,
    otAmount,
    grossPay: Math.round(grossPay * 100) / 100,
    epfEmployee: epf.employee,
    epfEmployer: epf.employer,
    socsoEmployee: socso.employee,
    socsoEmployer: socso.employer,
    eisEmployee: eis.employee,
    eisEmployer: eis.employer,
    pcb,
    netPay,
  };
}
