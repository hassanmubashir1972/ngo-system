import type { DisbursementBatch, Company, DisbursementLine, DonationSchedule } from './types';

function getMonthName(m: number) {
  return new Date(0, m - 1).toLocaleString('en', { month: 'short' });
}

interface Props {
  batch: DisbursementBatch;
  company?: Company;
}

export default function PrintVoucher({ batch, company }: Props) {
  const voucher = batch.journalEntries?.length > 0 ? batch.journalEntries[0] : null;
  const comp = company;

  return (
    <div className="hidden print:block w-full bg-white text-black p-4">
      {/* Company Header */}
      <div className="text-center border-b-2 border-slate-800 pb-4 mb-6">
        <h1 className="text-3xl font-extrabold uppercase tracking-wide">{comp?.name || 'NGO Foundation'}</h1>
        <p className="text-sm font-medium mt-1">{comp?.address || 'Head Office'}</p>
        <p className="text-sm font-medium">Phone: {comp?.phone || '-'} | Email: {comp?.email || '-'}</p>
      </div>

      {/* Voucher Title */}
      <div className="text-center mb-8">
        <h2 className="text-xl font-bold uppercase underline underline-offset-4">
          {batch.paymentMethod === 'CASH' ? 'Cash Payment Voucher (CPV)' : 'Bank Payment Voucher (BPV)'}
        </h2>
      </div>

      {/* Master Details */}
      <div className="flex justify-between mb-8 text-sm">
        <div>
          <p><strong>Batch No:</strong> {batch.batchNo}</p>
          <p><strong>Voucher No:</strong> {voucher?.entryNo || '-'}</p>
        </div>
        <div className="text-right">
          <p><strong>Date:</strong> {new Date(batch.disbursementDate).toLocaleDateString()}</p>
          <p><strong>Payment Method:</strong> {batch.paymentMethod}</p>
        </div>
      </div>

      {/* Payment Lines Table */}
      <table className="w-full text-left text-sm border-collapse border border-slate-400 mb-8">
        <thead>
          <tr className="bg-slate-100">
            <th className="border border-slate-400 p-2 text-center w-10">#</th>
            <th className="border border-slate-400 p-2">Paid To (Beneficiary)</th>
            <th className="border border-slate-400 p-2">Schedule Details (Donor, Category, Period)</th>
            <th className="border border-slate-400 p-2 text-right">Amount (Rs)</th>
          </tr>
        </thead>
        <tbody>
          {batch.lines?.map((line: DisbursementLine, i: number) => (
            <tr key={i} className="break-inside-avoid">
              <td className="border border-slate-400 p-2 text-center align-top">{i + 1}</td>
              <td className="border border-slate-400 p-2 align-top">{line.donee?.name || 'General'}</td>
              <td className="border border-slate-400 p-2 align-top">
                {line.donationSchedules?.map((sch: DonationSchedule, idx: number) => (
                  <div key={idx} className="mb-1 text-xs">
                    <strong>{sch.donation?.donor?.name || 'General Donor'}</strong> -{' '}
                    <span className="uppercase">{sch.donationDetail?.category}</span> -{' '}
                    {getMonthName(sch.targetMonth)} {sch.targetYear}
                  </div>
                ))}
                {(!line.donationSchedules || line.donationSchedules.length === 0) && 'Direct Allocation'}
              </td>
              <td className="border border-slate-400 p-2 text-right font-bold align-top">
                {Number(line.amount).toLocaleString()}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot className="break-inside-avoid">
          <tr className="bg-slate-100">
            <td colSpan={3} className="border border-slate-400 p-2 text-right font-bold uppercase">Total Disbursed Amount</td>
            <td className="border border-slate-400 p-2 text-right font-bold text-lg">
              Rs. {Number(batch.totalAmount).toLocaleString()}
            </td>
          </tr>
        </tfoot>
      </table>

      {/* Signatures */}
      <div className="break-inside-avoid flex justify-between mt-32 text-sm font-bold text-center">
        <div className="w-48 border-t border-black pt-2">Prepared By</div>
        <div className="w-48 border-t border-black pt-2">Checked By</div>
        <div className="w-48 border-t border-black pt-2">Authorized Signatory</div>
      </div>
    </div>
  );
}
