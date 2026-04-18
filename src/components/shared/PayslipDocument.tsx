import { Document, Page, Text, View, StyleSheet, Font } from "@react-pdf/renderer";
import { format } from "date-fns";

const styles = StyleSheet.create({
  page: { padding: 40, fontFamily: "Helvetica", fontSize: 10, color: "#1e293b" },
  header: { flexDirection: "row", justifyContent: "space-between", marginBottom: 24 },
  company: { fontSize: 18, fontFamily: "Helvetica-Bold", color: "#1d4ed8" },
  subtitle: { fontSize: 9, color: "#64748b", marginTop: 2 },
  title: { fontSize: 14, fontFamily: "Helvetica-Bold", marginBottom: 16 },
  section: { marginBottom: 16 },
  sectionTitle: { fontSize: 9, fontFamily: "Helvetica-Bold", color: "#64748b", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 6, borderBottom: "1 solid #e2e8f0", paddingBottom: 4 },
  row: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 3 },
  label: { color: "#64748b" },
  value: { fontFamily: "Helvetica-Bold" },
  totalRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 5, borderTop: "1 solid #cbd5e1", marginTop: 4 },
  totalLabel: { fontFamily: "Helvetica-Bold", fontSize: 11 },
  totalValue: { fontFamily: "Helvetica-Bold", fontSize: 11, color: "#16a34a" },
  netBox: { backgroundColor: "#f0fdf4", padding: 14, borderRadius: 6, flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 16 },
  netLabel: { fontFamily: "Helvetica-Bold", fontSize: 13 },
  netValue: { fontFamily: "Helvetica-Bold", fontSize: 18, color: "#16a34a" },
  footer: { marginTop: 32, fontSize: 8, color: "#94a3b8", textAlign: "center" },
  infoGrid: { flexDirection: "row", gap: 40, marginBottom: 20 },
  infoCol: { flex: 1 },
  infoLabel: { color: "#94a3b8", fontSize: 8, marginBottom: 1 },
  infoValue: { fontFamily: "Helvetica-Bold" },
});

export default function PayslipDocument({ payroll }: { payroll: any }) {
  const driver = payroll.drivers;
  const payMonth = format(new Date(payroll.pay_month), "MMMM yyyy");

  const rm = (v: number) => `RM ${Number(v).toLocaleString("en-MY", { minimumFractionDigits: 2 })}`;

  const totalDeductions =
    Number(payroll.epf_employee) +
    Number(payroll.socso_employee) +
    Number(payroll.eis_employee) +
    Number(payroll.pcb);

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.company}>HR Logistics</Text>
            <Text style={styles.subtitle}>Payslip — {payMonth}</Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={{ fontSize: 9, color: "#64748b" }}>Generated</Text>
            <Text style={{ fontSize: 9 }}>{format(new Date(), "d MMM yyyy")}</Text>
          </View>
        </View>

        {/* Employee Info */}
        <View style={styles.infoGrid}>
          <View style={styles.infoCol}>
            <Text style={styles.infoLabel}>EMPLOYEE NAME</Text>
            <Text style={styles.infoValue}>{driver.full_name}</Text>
          </View>
          <View style={styles.infoCol}>
            <Text style={styles.infoLabel}>IC NUMBER</Text>
            <Text style={styles.infoValue}>{driver.ic_number}</Text>
          </View>
          <View style={styles.infoCol}>
            <Text style={styles.infoLabel}>EPF NUMBER</Text>
            <Text style={styles.infoValue}>{driver.epf_number ?? "—"}</Text>
          </View>
          <View style={styles.infoCol}>
            <Text style={styles.infoLabel}>PAY PERIOD</Text>
            <Text style={styles.infoValue}>{payMonth}</Text>
          </View>
        </View>

        {/* Earnings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Earnings</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Basic Salary</Text>
            <Text style={styles.value}>{rm(payroll.basic_salary)}</Text>
          </View>
          {Number(payroll.ot_hours) > 0 && (
            <View style={styles.row}>
              <Text style={styles.label}>Overtime ({Number(payroll.ot_hours).toFixed(1)} hrs)</Text>
              <Text style={styles.value}>{rm(payroll.ot_amount)}</Text>
            </View>
          )}
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Gross Pay</Text>
            <Text style={styles.totalValue}>{rm(payroll.gross_pay)}</Text>
          </View>
        </View>

        {/* Deductions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Deductions (Employee)</Text>
          <View style={styles.row}>
            <Text style={styles.label}>EPF (Employee 11%)</Text>
            <Text style={styles.value}>({rm(payroll.epf_employee)})</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>SOCSO</Text>
            <Text style={styles.value}>({rm(payroll.socso_employee)})</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>EIS (0.4%)</Text>
            <Text style={styles.value}>({rm(payroll.eis_employee)})</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>PCB (Income Tax)</Text>
            <Text style={styles.value}>({rm(payroll.pcb)})</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total Deductions</Text>
            <Text style={{ ...styles.totalValue, color: "#dc2626" }}>({rm(totalDeductions)})</Text>
          </View>
        </View>

        {/* Employer contributions (for reference) */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Employer Contributions (For Reference)</Text>
          <View style={styles.row}>
            <Text style={styles.label}>EPF (Employer)</Text>
            <Text style={styles.value}>{rm(payroll.epf_employer)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>SOCSO (Employer)</Text>
            <Text style={styles.value}>{rm(payroll.socso_employer)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>EIS (Employer)</Text>
            <Text style={styles.value}>{rm(payroll.eis_employer)}</Text>
          </View>
        </View>

        {/* Net Pay */}
        <View style={styles.netBox}>
          <Text style={styles.netLabel}>NET PAY</Text>
          <Text style={styles.netValue}>{rm(payroll.net_pay)}</Text>
        </View>

        <Text style={styles.footer}>
          This is a computer-generated payslip and does not require a signature.
        </Text>
      </Page>
    </Document>
  );
}
