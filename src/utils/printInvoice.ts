import { Invoice, CompanyInfo } from '../types';

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';
};

export const formatDate = (dateStr: string): string => {
  return new Date(dateStr).toLocaleDateString('fr-FR', {
    year: 'numeric', month: 'long', day: 'numeric'
  });
};

export const getStatusColor = (status: string): string => {
  switch (status) {
    case 'paid': return '#759f35';
    case 'sent': return '#008cd0';
    case 'draft': return '#888';
    case 'cancelled': return '#dc3545';
    default: return '#888';
  }
};

export const getStatusLabel = (status: string): string => {
  switch (status) {
    case 'paid': return 'Payée';
    case 'sent': return 'Envoyée';
    case 'draft': return 'Brouillon';
    case 'cancelled': return 'Annulée';
    default: return status;
  }
};

export const printInvoice = (invoice: Invoice, companyInfo: CompanyInfo): void => {
  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  const compactMode = invoice.items.length > 4 || (invoice.notes || '').length > 140;
  const noteText = (invoice.notes || '').trim();

  const itemsRows = invoice.items.map((item, i) => 
    '<tr style="background-color: ' + (i % 2 === 0 ? '#f0f7ff' : '#ffffff') + ';">' +
    '<td style="padding: ' + (compactMode ? '9px 12px' : '12px 14px') + '; border-bottom: 1px solid #e0e0e0;"><strong style="color: #008cd0; font-size: ' + (compactMode ? '12px' : '13px') + ';">' + item.articleName + '</strong><div style="font-size: ' + (compactMode ? '10px' : '11px') + '; color: #888; margin-top: 2px; line-height: 1.25;">' + item.description + '</div></td>' +
    '<td style="padding: ' + (compactMode ? '9px 10px' : '12px 12px') + '; text-align: center; border-bottom: 1px solid #e0e0e0; font-weight: 500; font-size: ' + (compactMode ? '11px' : '12px') + ';">' + item.quantity + ' <span style="color: #759f35;">' + item.unit + '</span></td>' +
    '<td style="padding: ' + (compactMode ? '9px 10px' : '12px 12px') + '; text-align: right; border-bottom: 1px solid #e0e0e0; font-size: ' + (compactMode ? '11px' : '12px') + ';">' + formatCurrency(item.unitPrice) + '</td>' +
    '<td style="padding: ' + (compactMode ? '9px 10px' : '12px 12px') + '; text-align: right; border-bottom: 1px solid #e0e0e0; font-weight: bold; color: #333; font-size: ' + (compactMode ? '11px' : '12px') + ';">' + formatCurrency(item.total) + '</td>' +
    '</tr>'
  ).join('');

  const html = '<!DOCTYPE html>' +
    '<html>' +
    '<head>' +
    '<meta charset="UTF-8">' +
    '<title>Facture ' + invoice.invoiceNumber + ' - Auspice</title>' +
    '<style>' +
    '* { box-sizing: border-box; margin: 0; padding: 0; }' +
    '@page { size: A4 portrait; margin: 8mm; }' +
    'body { font-family: \'Segoe UI\', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; color: #333; background: #fff; font-size: 12px; line-height: 1.35; }' +
    '.page { max-width: 780px; margin: 0 auto; padding: 22px; }' +
    '.page.compact { padding: 16px; }' +
    '.top-bar { height: 5px; background: linear-gradient(90deg, #008cd0 0%, #759f35 100%); margin-bottom: 14px; border-radius: 3px; }' +
    '.header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 4px; gap: 16px; }' +
    '.logo-container { max-width: 48%; }' +
    '.logo { font-size: 30px; font-weight: 800; color: #008cd0; letter-spacing: -1px; line-height: 1; }' +
    '.logo span { color: #759f35; }' +
    '.logo-subtitle { font-size: 10px; color: #759f35; font-weight: 700; letter-spacing: 1.2px; text-transform: uppercase; margin-top: 2px; }' +
    '.company-info { text-align: right; font-size: 11px; line-height: 1.45; max-width: 44%; }' +
    '.company-info .name { font-weight: 700; font-size: 14px; color: #008cd0; }' +
    '.company-info .detail { color: #666; }' +
    '.divider { height: 2px; background: linear-gradient(90deg, #008cd0, #759f35); margin: 12px 0 14px; border-radius: 2px; }' +
    '.invoice-title-section { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; gap: 12px; }' +
    '.invoice-title { font-size: 23px; font-weight: 800; color: #008cd0; letter-spacing: 0.5px; }' +
    '.invoice-title small { font-size: 12px; font-weight: 600; color: #759f35; }' +
    '.invoice-number-badge { background: linear-gradient(135deg, #759f35, #5a8028); color: white; padding: 7px 14px; border-radius: 8px; font-weight: 700; font-size: 12px; letter-spacing: 0.3px; white-space: nowrap; }' +
    '.info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 14px; }' +
    '.info-box { padding: 12px; border-radius: 8px; border: 1px solid #e8f0fe; background: linear-gradient(135deg, #f8fbff 0%, #f0f7ff 100%); page-break-inside: avoid; }' +
    '.info-box.client-box { border-left: 4px solid #008cd0; }' +
    '.info-box.details-box { border-left: 4px solid #759f35; }' +
    '.info-box h3 { color: #008cd0; margin-bottom: 8px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.7px; }' +
    '.info-box.details-box h3 { color: #759f35; }' +
    '.info-box .client-name { font-weight: 700; font-size: 13px; color: #333; margin-bottom: 3px; }' +
    '.info-box .info-line { color: #666; font-size: 11px; margin-bottom: 2px; line-height: 1.35; }' +
    '.info-box .info-line strong { color: #555; }' +
    '.status-badge { display: inline-block; padding: 4px 10px; border-radius: 20px; color: white; font-size: 10px; font-weight: 700; letter-spacing: 0.3px; }' +
    '.table-container { margin-bottom: 14px; border-radius: 8px; overflow: hidden; box-shadow: 0 1px 5px rgba(0,0,0,0.05); border: 1px solid #e0e0e0; page-break-inside: avoid; }' +
    'table { width: 100%; border-collapse: collapse; table-layout: fixed; }' +
    'th { background: linear-gradient(135deg, #008cd0, #0077b3); color: white; padding: 10px 12px; text-align: left; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.4px; }' +
    'th:nth-child(2), th:nth-child(3), th:nth-child(4) { text-align: center; }' +
    'th:nth-child(3), th:nth-child(4) { text-align: right; }' +
    'td { padding: 10px 12px; border-bottom: 1px solid #e8e8e8; font-size: 11px; vertical-align: top; }' +
    'tr:last-child td { border-bottom: none; }' +
    '.totals-section { display: flex; justify-content: flex-end; margin-bottom: 12px; page-break-inside: avoid; }' +
    '.totals-box { width: 260px; background: linear-gradient(135deg, #f8fbff 0%, #f0f7ff 100%); border-radius: 8px; padding: 12px 14px; border: 2px solid #008cd0; }' +
    '.totals-row { display: flex; justify-content: space-between; padding: 4px 0; font-size: 12px; color: #555; }' +
    '.totals-row.total { font-size: 18px; font-weight: 800; color: #008cd0; border-top: 2px solid #759f35; margin-top: 4px; padding-top: 8px; }' +
    '.totals-row.total span:last-child { color: #759f35; }' +
    '.notes-section { background: #f9fdf5; border-left: 4px solid #759f35; padding: 10px 12px; border-radius: 0 8px 8px 0; margin-bottom: 12px; page-break-inside: avoid; }' +
    '.notes-section h3 { color: #759f35; margin-bottom: 5px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.7px; }' +
    '.notes-section p { color: #555; font-size: 11px; line-height: 1.35; margin: 0; }' +
    '.footer { text-align: center; padding-top: 10px; border-top: 2px solid #e8f0fe; margin-top: 6px; page-break-inside: avoid; }' +
    '.footer-line { height: 2px; background: linear-gradient(90deg, #759f35, #008cd0); margin-bottom: 10px; border-radius: 2px; }' +
    '.footer p { color: #999; font-size: 10px; margin-bottom: 2px; line-height: 1.25; }' +
    '.footer .thanks { color: #759f35; font-weight: 700; font-size: 11px; margin-top: 4px; }' +
    '@media print { ' +
    '  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } ' +
    '  .page { max-width: none; width: 100%; padding: 0; } ' +
    '  .top-bar, .divider, .footer-line, th, .invoice-number-badge, .status-badge, .totals-box { -webkit-print-color-adjust: exact; print-color-adjust: exact; } ' +
    '  .page, .info-box, .table-container, .totals-section, .notes-section, .footer { page-break-inside: avoid; break-inside: avoid; } ' +
    '} ' +
    '</style>' +
    '</head>' +
    '<body>' +
    '<div class="page' + (compactMode ? ' compact' : '') + '">' +
    '<div class="top-bar"></div>' +
    '<div class="header">' +
    '<div class="logo-container">' +
    '<img src="/logo.png" alt="Auspice" style="max-height: 55px; margin-bottom: 3px;" onerror="this.style.display=\'none\'" />' +
    '</div>' +
    '<div class="company-info">' +
    '<div class="name">' + companyInfo.name + '</div>' +
    '<div class="detail">' + companyInfo.address + '</div>' +
    '<div class="detail">Tel: ' + companyInfo.phone + '</div>' +
    '<div class="detail">' + companyInfo.email + '</div>' +
    '</div>' +
    '</div>' +
    '<div class="divider"></div>' +
    '<div class="invoice-title-section">' +
    '<div class="invoice-title">FACTURE <small>n°</small></div>' +
    '<div class="invoice-number-badge">' + invoice.invoiceNumber + '</div>' +
    '</div>' +
    '<div class="info-grid">' +
    '<div class="info-box client-box" style="grid-column: 1 / -1;">' +
    '<h3>📋 Informations Client</h3>' +
    '<div class="client-name">' + invoice.clientName + '</div>' +
    '<div class="info-line">' + invoice.clientAddress + '</div>' +
    '<div class="info-line">📞 ' + invoice.clientPhone + '</div>' +
    '<div class="info-line">✉️ ' + invoice.clientEmail + '</div>' +
    '</div>' +
    '</div>' +
    '<div class="table-container">' +
    '<table>' +
    '<thead><tr>' +
    '<th style="width: 45%;">Description</th>' +
    '<th style="width: 15%; text-align: center;">Quantité</th>' +
    '<th style="width: 20%; text-align: right;">Prix Unitaire</th>' +
    '<th style="width: 20%; text-align: right;">Total</th>' +
    '</tr></thead>' +
    '<tbody>' +
    itemsRows +
    '</tbody>' +
    '</table>' +
    '</div>' +
    '<div class="totals-section">' +
    '<div class="totals-box">' +
    '<div class="totals-row total">' +
    '<span>TOTAL À PAYER</span>' +
    '<span>' + formatCurrency(invoice.total) + '</span>' +
    '</div>' +
    '</div>' +
    '</div>' +
    (noteText ? '<div class="notes-section"><h3>📝 Notes & Conditions</h3><p>' + (compactMode && noteText.length > 220 ? noteText.slice(0, 217) + '...' : noteText) + '</p></div>' : '') +
    '<div class="footer-line"></div>' +
    '<div class="footer">' +
    '<p>' + companyInfo.name + ' — ' + companyInfo.rc + ' | ' + companyInfo.nif + '</p>' +
    '<p class="thanks">🌿 Merci pour votre confiance</p>' +
    '</div>' +
    '</div>' +
    '<script>window.onload = function() { setTimeout(function() { window.print(); }, 300); }</script>' +
    '</body>' +
    '</html>';

  printWindow.document.write(html);
  printWindow.document.close();
};
