'use client';
import { type Shipment } from '@/lib/store';
import jsPDF from 'jspdf';

interface InvoiceGeneratorProps {
  shipment: Shipment;
}

export function generateInvoicePDF(shipment: Shipment) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = 210;
  const margin = 20;

  // Background header
  doc.setFillColor(249, 115, 22);
  doc.rect(0, 0, pageW, 40, 'F');

  // Logo area
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('FRET-DZ', margin, 18);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('B2B Delivery Solutions — Algeria', margin, 26);
  doc.text('www.fret-dz.com', margin, 33);

  // Invoice label top right
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('DELIVERY INVOICE', pageW - margin, 18, { align: 'right' });
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`#${shipment.tracking_code}`, pageW - margin, 26, { align: 'right' });
  doc.text(new Date().toLocaleDateString('fr-DZ'), pageW - margin, 33, { align: 'right' });

  // Gray section
  doc.setFillColor(245, 247, 250);
  doc.rect(0, 40, pageW, 30, 'F');
  doc.setTextColor(100, 100, 120);
  doc.setFontSize(9);
  doc.text('CLIENT NAME', margin, 52);
  doc.text('STATUS', pageW / 2, 52, { align: 'center' });
  doc.text('PAYMENT METHOD', pageW - margin, 52, { align: 'right' });
  doc.setTextColor(20, 20, 40);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(shipment.client_name ?? '—', margin, 62);
  doc.text((shipment.status ?? '—').toUpperCase(), pageW / 2, 62, { align: 'center' });
  doc.text((shipment.payment_method ?? 'N/A').toUpperCase(), pageW - margin, 62, { align: 'right' });

  // Shipment details
  let y = 85;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(20, 20, 40);
  doc.text('SHIPMENT DETAILS', margin, y);
  y += 2;
  doc.setDrawColor(249, 115, 22);
  doc.setLineWidth(0.5);
  doc.line(margin, y, pageW - margin, y);
  y += 8;

  const details = [
    ['Tracking Code', shipment.tracking_code],
    ['Description', shipment.description],
    ['Weight', shipment.weight_kg ? `${shipment.weight_kg} kg` : '—'],
    ['Driver', shipment.driver_name ?? '—'],
    ['Pickup Address', shipment.pickup_address ?? '—'],
    ['Delivery Address', shipment.delivery_address ?? '—'],
    ['Estimated Delivery', shipment.estimated_delivery ?? '—'],
    ['Created At', shipment.created_at ? new Date(shipment.created_at).toLocaleDateString('fr-DZ') : '—'],
  ];

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  details.forEach(([label, val]) => {
    doc.setTextColor(120, 130, 150);
    doc.text(label, margin, y);
    doc.setTextColor(20, 20, 40);
    doc.text(val ?? '—', margin + 55, y);
    y += 8;
  });

  // Pricing
  y += 4;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(20, 20, 40);
  doc.text('PRICING', margin, y);
  y += 2;
  doc.setDrawColor(249, 115, 22);
  doc.line(margin, y, pageW - margin, y);
  y += 8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);

  const commission = shipment.commission ?? 0;
  const price = shipment.price ?? 0;
  const subtotal = price - commission;

  const pricing = [
    ['Subtotal', `${subtotal.toLocaleString('fr-DZ')} DZD`],
    ['Platform Fee (10%)', `${commission.toLocaleString('fr-DZ')} DZD`],
  ];
  pricing.forEach(([label, val]) => {
    doc.setTextColor(120, 130, 150);
    doc.text(label, margin, y);
    doc.setTextColor(20, 20, 40);
    doc.text(val, pageW - margin, y, { align: 'right' });
    y += 9;
  });

  // Total
  doc.setFillColor(249, 115, 22);
  doc.rect(margin, y, pageW - margin * 2, 14, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(255, 255, 255);
  doc.text('TOTAL', margin + 4, y + 9);
  doc.text(`${price.toLocaleString('fr-DZ')} DZD`, pageW - margin - 4, y + 9, { align: 'right' });
  y += 24;

  // Footer
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(150, 150, 170);
  doc.text('Thank you for choosing FRET-DZ — Algeria\'s B2B logistics platform.', pageW / 2, y, { align: 'center' });
  doc.text('For support: support@fret-dz.com', pageW / 2, y + 6, { align: 'center' });

  doc.save(`invoice-${shipment.tracking_code}.pdf`);
}

export default function InvoiceButton({ shipment }: InvoiceGeneratorProps) {
  return (
    <button
      onClick={() => generateInvoicePDF(shipment)}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: '8px',
        background: 'rgba(96,165,250,0.1)', border: '1px solid rgba(96,165,250,0.3)',
        borderRadius: '50px', padding: '8px 18px',
        color: '#60A5FA', fontFamily: 'Outfit, sans-serif', fontWeight: 600,
        fontSize: '0.85rem', cursor: 'pointer', transition: 'all 0.2s',
      }}
      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(96,165,250,0.2)'; }}
      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(96,165,250,0.1)'; }}
    >
      📄 Download Invoice PDF
    </button>
  );
}
