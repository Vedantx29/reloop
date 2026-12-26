import { jsPDF } from 'jspdf'
import { LISTINGS } from './data.js'

export function downloadReceipt(r) {
  const partner = LISTINGS.find((l) => l.id === r.listing_id)
  const doc = new jsPDF()
  doc.setFontSize(18)
  doc.text('ReLoop pickup receipt (MOCK HANDOVER)', 20, 20)
  doc.setFontSize(12)
  const lines = [
    `Device ID: ${r.id}`,
    `Device: ${r.device_type}, ${r.age_years} year(s) old, ${r.condition}`,
    `Service: ${r.choice}`,
    `Recipient: ${partner?.name} (sample business)`,
    `Registration: ${partner?.regNo} (invented sample number)`,
    `Request date: ${new Date(r.created_at).toLocaleDateString('en-IN')}`,
    'Data checklist: self-declared by the user. Erasure is not guaranteed.',
    'This is a prototype record. No real pickup took place.',
  ]
  lines.forEach((line, i) => doc.text(line, 20, 36 + i * 9))
  doc.save(`receipt-${r.id}.pdf`)
}
