
import { Invoice, Estimate, CompanySettings, Client, Address, Staff, TimeEntry, Paystub } from '../types';

declare const jspdf: any;

const formatAddress = (addr: Address) => {
  return `${addr.line1}${addr.line2 ? ', ' + addr.line2 : ''}\n${addr.city}, ${addr.state} ${addr.zip}`;
};

export const generateDocumentPDF = async (
  doc: Invoice | Estimate,
  client: Client,
  settings: CompanySettings,
  type: 'INVOICE' | 'ESTIMATE'
) => {
  const { jsPDF } = jspdf;
  const pdf = new jsPDF();
  
  // Brand Colors
  const accentColor = [34, 197, 94]; // #22c55e - Brand Green
  const textColorPrimary = [31, 41, 55]; // #1f2937 - Dark Gray
  const textColorSecondary = [107, 114, 128]; // #6b7280 - Medium Gray
  const borderColor = [229, 231, 235]; // #e5e7eb - Light Gray

  // Font Setup
  pdf.setFont('helvetica');

  // 1. Header Section
  pdf.setFillColor(accentColor[0], accentColor[1], accentColor[2]);
  pdf.rect(0, 0, 210, 2, 'F');

  let logoWidth = 0;
  let logoHeight = 22;
  if (settings.logoImage) {
    try {
      logoWidth = 35;
      // Passing undefined for format allows jsPDF to auto-detect (PNG/JPG/WEBP) from the base64 string
      pdf.addImage(settings.logoImage, undefined, 15, 12, logoWidth, logoHeight, undefined, 'FAST');
    } catch (e) {
      console.error("Error adding company logo image", e);
      logoWidth = 0; // Reset width if image fails
    }
  }

  pdf.setFontSize(18);
  pdf.setTextColor(textColorPrimary[0], textColorPrimary[1], textColorPrimary[2]);
  pdf.setFont('helvetica', 'bold');
  const nameX = (settings.logoImage && logoWidth > 0) ? 15 + logoWidth + 5 : 15;
  pdf.text(settings.companyName.toUpperCase(), nameX, 24);

  pdf.setFontSize(28);
  pdf.setTextColor(textColorPrimary[0], textColorPrimary[1], textColorPrimary[2]);
  pdf.setFont('helvetica', 'bold');
  pdf.text(type, 195, 25, { align: 'right' });
  
  pdf.setFontSize(12);
  pdf.setTextColor(textColorSecondary[0], textColorSecondary[1], textColorSecondary[2]);
  pdf.setFont('helvetica', 'normal');
  const docNum = (doc as any).invoiceNumber || (doc as any).estimateNumber;
  pdf.text(`#${docNum}`, 195, 32, { align: 'right' });

  let currentY = 55;
  
  pdf.setFontSize(10);
  pdf.setTextColor(textColorPrimary[0], textColorPrimary[1], textColorPrimary[2]);
  pdf.setFont('helvetica', 'bold');
  pdf.text('FROM', 15, currentY);
  
  pdf.setFontSize(9);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(textColorSecondary[0], textColorSecondary[1], textColorSecondary[2]);
  const companyAddr = pdf.splitTextToSize(formatAddress(settings.address), 70);
  pdf.text(companyAddr, 15, currentY + 7);
  pdf.text(`Phone: ${settings.phone}`, 15, currentY + 7 + (companyAddr.length * 4.5) + 2);
  pdf.text(`Email: ${settings.email}`, 15, currentY + 12 + (companyAddr.length * 4.5) + 2);

  pdf.setFontSize(10);
  pdf.setTextColor(textColorPrimary[0], textColorPrimary[1], textColorPrimary[2]);
  pdf.setFont('helvetica', 'bold');
  pdf.text('BILL TO', 120, currentY);

  let clientLogoOffset = 0;
  if (client.logoImage) {
    try {
      pdf.addImage(client.logoImage, undefined, 120, currentY + 4, 15, 15, undefined, 'FAST');
      clientLogoOffset = 20;
    } catch (e) {
      console.error("Error adding client logo image", e);
    }
  }
  
  pdf.setFontSize(9);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(textColorPrimary[0], textColorPrimary[1], textColorPrimary[2]);
  pdf.text(client.name, 120 + clientLogoOffset, currentY + 7);
  
  pdf.setFontSize(9);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(textColorSecondary[0], textColorSecondary[1], textColorSecondary[2]);
  const clientAddr = pdf.splitTextToSize(formatAddress(client.billingAddress), 70);
  pdf.text(clientAddr, 120 + clientLogoOffset, currentY + 12);
  if (client.email) {
    pdf.text(client.email, 120 + clientLogoOffset, currentY + 12 + (clientAddr.length * 4.5) + 2);
  }

  currentY += 45;
  pdf.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
  pdf.setFillColor(249, 250, 251); 
  pdf.rect(15, currentY, 180, 15, 'F');
  pdf.setLineWidth(0.1);
  pdf.rect(15, currentY, 180, 15, 'S');

  const metaLabels = ['DATE', 'DUE DATE', 'P.O. #', 'LICENSE #'];
  const metaValues = [
    doc.issueDate,
    (doc as any).dueDate || (doc as any).validUntil || '—',
    doc.poNumber || '—',
    settings.licenseNumber || '—'
  ];

  pdf.setFontSize(7);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(textColorSecondary[0], textColorSecondary[1], textColorSecondary[2]);
  
  const colWidth = 180 / 4;
  metaLabels.forEach((label, i) => {
    pdf.text(label, 15 + (i * colWidth) + 5, currentY + 5);
    pdf.setFontSize(9);
    pdf.setTextColor(textColorPrimary[0], textColorPrimary[1], textColorPrimary[2]);
    pdf.text(metaValues[i], 15 + (i * colWidth) + 5, currentY + 10);
  });

  (pdf as any).autoTable({
    startY: currentY + 22,
    head: [['DESCRIPTION', 'RATE', 'QTY', 'AMOUNT']],
    body: doc.lineItems.map(item => [
      { content: `${item.name}\n${item.description}`, styles: { fontStyle: 'bold', textColor: textColorPrimary } },
      `$${item.unitPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
      item.qty.toString(),
      `$${(item.qty * item.unitPrice).toLocaleString(undefined, { minimumFractionDigits: 2 })}`
    ]),
    theme: 'striped',
    headStyles: { 
      fillColor: [243, 244, 246], 
      textColor: textColorPrimary, 
      fontSize: 8, 
      fontStyle: 'bold',
      halign: 'left'
    },
    bodyStyles: { 
      fontSize: 9, 
      textColor: textColorSecondary 
    },
    columnStyles: {
      0: { cellWidth: 'auto' },
      1: { cellWidth: 30, halign: 'right' },
      2: { cellWidth: 20, halign: 'center' },
      3: { cellWidth: 35, halign: 'right' }
    },
    margin: { left: 15, right: 15 }
  });

  let finalY = (pdf as any).lastAutoTable.finalY + 10;
  if (finalY > 230) { pdf.addPage(); finalY = 20; }

  const totalsX = 135;
  const renderLine = (label: string, value: string, isBold: boolean = false, isAccent: boolean = false) => {
    pdf.setFontSize(isBold ? 11 : 9);
    pdf.setFont('helvetica', isBold ? 'bold' : 'normal');
    pdf.setTextColor(isAccent ? accentColor[0] : textColorPrimary[0], isAccent ? accentColor[1] : textColorPrimary[1], isAccent ? accentColor[2] : textColorPrimary[2]);
    pdf.text(label, totalsX, finalY);
    pdf.text(value, 195, finalY, { align: 'right' });
    finalY += isBold ? 10 : 6;
  };

  renderLine('Subtotal', `$${doc.subtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}`);
  if (doc.discountValue && doc.discountValue > 0) {
    renderLine('Discount', `-$${doc.discountValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}`);
  }
  renderLine(`Tax (${doc.taxRate}%)`, `$${doc.taxAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}`);
  pdf.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
  pdf.line(totalsX, finalY - 2, 195, finalY - 2);
  finalY += 4;
  renderLine('TOTAL', `$${doc.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}`, true);

  if (type === 'INVOICE') {
    const inv = doc as Invoice;
    renderLine('Amount Paid', `$${inv.amountPaid.toLocaleString(undefined, { minimumFractionDigits: 2 })}`);
    pdf.setFillColor(accentColor[0], accentColor[1], accentColor[2], 0.1);
    pdf.rect(totalsX - 2, finalY - 4.5, 62, 8, 'F');
    renderLine('BALANCE DUE', `$${inv.balanceDue.toLocaleString(undefined, { minimumFractionDigits: 2 })}`, true, true);
  }

  // Payment Options for Invoices
  if (type === 'INVOICE') {
    let paymentY = (pdf as any).lastAutoTable.finalY + 10;
    if (paymentY > 210) { pdf.addPage(); paymentY = 20; }

    pdf.setFontSize(10);
    pdf.setTextColor(textColorPrimary[0], textColorPrimary[1], textColorPrimary[2]);
    pdf.setFont('helvetica', 'bold');
    pdf.text('PAYMENT METHODS', 15, paymentY);
    
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(textColorSecondary[0], textColorSecondary[1], textColorSecondary[2]);
    
    let payTextY = paymentY + 7;
    if (settings.zelle) {
      pdf.text(`Zelle: ${settings.zelle}`, 15, payTextY);
      payTextY += 5;
    }
    if (settings.venmo) {
      pdf.text(`Venmo: ${settings.venmo}`, 15, payTextY);
      payTextY += 5;
    }
    if (settings.applePay) {
      pdf.text(`Apple Pay: ${settings.applePay}`, 15, payTextY);
      payTextY += 5;
    }
    if (settings.cashapp) {
      pdf.text(`Cash App: ${settings.cashapp}`, 15, payTextY);
      payTextY += 5;
    }
    if (settings.paypal) {
      pdf.text(`PayPal: ${settings.paypal}`, 15, payTextY);
      payTextY += 5;
    }
    if (settings.bankAccount) {
      pdf.text(`Bank Account: ${settings.bankAccount}`, 15, payTextY);
      payTextY += 5;
    }
    if (settings.paymentInstructions) {
      const splitPayNote = pdf.splitTextToSize(settings.paymentInstructions, 100);
      pdf.text(splitPayNote, 15, payTextY);
    }
  }

  if (doc.showClientSignature && doc.clientSignature) {
    const sigY = 240;
    pdf.line(15, sigY + 15, 80, sigY + 15);
    pdf.setFontSize(8);
    pdf.setTextColor(textColorSecondary[0], textColorSecondary[1], textColorSecondary[2]);
    pdf.text('CLIENT SIGNATURE', 15, sigY + 20);
    pdf.addImage(doc.clientSignature, 'PNG', 15, sigY, 60, 15);
  }

  pdf.setFontSize(8);
  pdf.setTextColor(textColorSecondary[0], textColorSecondary[1], textColorSecondary[2]);
  const footerNote = type === 'INVOICE' ? settings.invoiceFooterNote : settings.estimateFooterNote;
  const splitFooter = pdf.splitTextToSize(footerNote, 180);
  pdf.text(splitFooter, 15, 280);

  pdf.save(`${type.toLowerCase()}_${docNum}.pdf`);
};

export const generatePaystubPDF = async (staff: Staff, paystub: Paystub, timeEntries: TimeEntry[], settings: CompanySettings) => {
  const { jsPDF } = jspdf;
  const pdf = new jsPDF();
  
  const accentColor = [34, 197, 94]; // Green
  const textColorPrimary = [31, 41, 55]; // Dark
  const textColorSecondary = [107, 114, 128]; // Gray
  
  pdf.setFillColor(accentColor[0], accentColor[1], accentColor[2]);
  pdf.rect(0, 0, 210, 2, 'F');

  // Add Company Logo if present
  let logoWidth = 0;
  let logoHeight = 22;
  if (settings.logoImage) {
    try {
      logoWidth = 35;
      pdf.addImage(settings.logoImage, undefined, 15, 12, logoWidth, logoHeight, undefined, 'FAST');
    } catch (e) {
      console.error("Error adding logo image to paystub", e);
    }
  }

  // Header
  pdf.setFontSize(24);
  pdf.setTextColor(textColorPrimary[0], textColorPrimary[1], textColorPrimary[2]);
  pdf.setFont('helvetica', 'bold');
  const headerX = (settings.logoImage) ? 15 + logoWidth + 5 : 15;
  pdf.text('PAYSTUB', headerX, 25);
  
  pdf.setFontSize(10);
  pdf.setTextColor(textColorSecondary[0], textColorSecondary[1], textColorSecondary[2]);
  pdf.setFont('helvetica', 'normal');
  pdf.text(`Issue Date: ${paystub.issueDate}`, 195, 25, { align: 'right' });

  // Company and Employee Info
  let currentY = 50;
  pdf.setFontSize(12);
  pdf.setTextColor(textColorPrimary[0], textColorPrimary[1], textColorPrimary[2]);
  pdf.setFont('helvetica', 'bold');
  pdf.text('COMPANY', 15, currentY);
  pdf.text('EMPLOYEE', 120, currentY);

  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(textColorSecondary[0], textColorSecondary[1], textColorSecondary[2]);
  pdf.text(settings.companyName, 15, currentY + 7);
  pdf.text(formatAddress(settings.address), 15, currentY + 14);

  pdf.text(staff.name, 120, currentY + 7);
  pdf.text(staff.jobDescription, 120, currentY + 14);
  pdf.text(`Rate: $${staff.hourlyRate.toFixed(2)}/hr`, 120, currentY + 21);

  // Period
  currentY += 40;
  pdf.setFillColor(249, 250, 251);
  pdf.rect(15, currentY, 180, 15, 'F');
  pdf.setDrawColor(229, 231, 235);
  pdf.rect(15, currentY, 180, 15, 'S');
  
  pdf.setFontSize(10);
  pdf.setTextColor(textColorPrimary[0], textColorPrimary[1], textColorPrimary[2]);
  pdf.setFont('helvetica', 'bold');
  pdf.text(`Pay Period: ${paystub.periodStart} to ${paystub.periodEnd}`, 20, currentY + 9);

  // Earnings Table
  (pdf as any).autoTable({
    startY: currentY + 25,
    head: [['DATE', 'DESCRIPTION', 'HOURS', 'RATE', 'SUBTOTAL']],
    body: timeEntries.map(e => [
      e.date,
      e.description,
      e.hours.toFixed(1),
      `$${staff.hourlyRate.toFixed(2)}`,
      `$${(e.hours * staff.hourlyRate).toFixed(2)}`
    ]),
    theme: 'striped',
    headStyles: { fillColor: [243, 244, 246], textColor: [31, 41, 55], fontStyle: 'bold' },
    styles: { fontSize: 9 }
  });

  const finalY = (pdf as any).lastAutoTable.finalY + 15;
  
  // Summary
  pdf.setFillColor(accentColor[0], accentColor[1], accentColor[2], 0.05);
  pdf.rect(120, finalY - 8, 75, 25, 'F');
  
  pdf.setFontSize(10);
  pdf.setTextColor(textColorSecondary[0], textColorSecondary[1], textColorSecondary[2]);
  pdf.text('Total Hours:', 125, finalY);
  pdf.text(`${paystub.totalHours.toFixed(1)}`, 185, finalY, { align: 'right' });
  
  pdf.setFontSize(14);
  pdf.setTextColor(accentColor[0], accentColor[1], accentColor[2]);
  pdf.setFont('helvetica', 'bold');
  pdf.text('GROSS PAY:', 125, finalY + 10);
  pdf.text(`$${paystub.grossPay.toLocaleString(undefined, { minimumFractionDigits: 2 })}`, 185, finalY + 10, { align: 'right' });

  pdf.save(`paystub_${staff.name.replace(/\s+/g, '_')}_${paystub.periodEnd}.pdf`);
};
