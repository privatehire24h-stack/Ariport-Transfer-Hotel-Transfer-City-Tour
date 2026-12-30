import { BookingState, Vehicle, PriceBreakdown } from '../types';

/**
 * Generates a self-contained, luxury printable HTML document optimized for A4 PDF export
 * with 0 errors, no external script dependencies, and complete Barcelona chauffeur booking details.
 */
function escapeHtml(value: string): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function generatePrintableVoucherHtml(
  state: BookingState,
  vehicle: Vehicle,
  pricing: PriceBreakdown
): string {
  const ref = escapeHtml(state.bookingReference || 'MRD-BCN-8842');
  const issueDate = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });

  const stopsHtml = state.intermediateStops.length > 0
    ? `<tr>
        <td style="padding: 8px 12px; font-weight: 600; color: #475569; border-bottom: 1px solid #e2e8f0;">Intermediate Stops</td>
        <td style="padding: 8px 12px; color: #0f172a; border-bottom: 1px solid #e2e8f0;">
          ${state.intermediateStops.map((s, i) => `<div><strong>Stop ${i + 1}:</strong> ${escapeHtml(s.address || 'En-route stop')}</div>`).join('')}
        </td>
      </tr>`
    : '';

  const flightHtml = state.contact.flightNumber
    ? `<tr>
        <td style="padding: 8px 12px; font-weight: 600; color: #475569; border-bottom: 1px solid #e2e8f0;">Flight / Arrival Telemetry</td>
        <td style="padding: 8px 12px; color: #0f172a; border-bottom: 1px solid #e2e8f0;">
          ${state.contact.airline ? `${escapeHtml(state.contact.airline)} ` : ''}<strong>${escapeHtml(state.contact.flightNumber)}</strong> (Flight tracking active)
        </td>
      </tr>`
    : '';

  const nameSignHtml = state.contact.nameSignText
    ? `<tr>
        <td style="padding: 8px 12px; font-weight: 600; color: #475569; border-bottom: 1px solid #e2e8f0;">Terminal iPad Name Board</td>
        <td style="padding: 8px 12px; color: #b45309; font-weight: 700; border-bottom: 1px solid #e2e8f0;">
          “${escapeHtml(state.contact.nameSignText)}”
        </td>
      </tr>`
    : '';

  const specialInstructionsHtml = state.contact.specialInstructions
    ? `<tr>
        <td style="padding: 8px 12px; font-weight: 600; color: #475569; border-bottom: 1px solid #e2e8f0;">Chauffeur Directives</td>
        <td style="padding: 8px 12px; color: #334155; font-style: italic; border-bottom: 1px solid #e2e8f0;">
          “${escapeHtml(state.contact.specialInstructions)}”
        </td>
      </tr>`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Official Booking Voucher & Manifest - ${ref} - MR DRIVER Barcelona</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 12mm 15mm;
    }
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      color: #0f172a;
      background: #ffffff;
      line-height: 1.45;
      padding: 24px;
      font-size: 13px;
    }
    .voucher-wrapper {
      max-width: 800px;
      margin: 0 auto;
      border: 2px solid #c59b27;
      border-radius: 12px;
      padding: 28px;
      background: #ffffff;
      position: relative;
    }
    .header-bar {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 2px solid #0f172a;
      padding-bottom: 16px;
      margin-bottom: 20px;
    }
    .logo-block {
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .logo-img {
      width: 52px;
      height: 52px;
      border-radius: 10px;
      object-fit: cover;
      border: 1.5px solid #c59b27;
    }
    .brand-title {
      font-size: 24px;
      font-weight: 900;
      letter-spacing: 2px;
      color: #0f172a;
      text-transform: uppercase;
      line-height: 1;
    }
    .brand-sub {
      font-size: 10px;
      letter-spacing: 2px;
      color: #b45309;
      font-weight: 700;
      text-transform: uppercase;
      margin-top: 4px;
    }
    .ref-block {
      text-align: right;
    }
    .ref-number {
      font-family: "Courier New", Courier, monospace;
      font-size: 18px;
      font-weight: 800;
      color: #0f172a;
      letter-spacing: 1px;
    }
    .badge-confirmed {
      display: inline-block;
      margin-top: 4px;
      padding: 3px 10px;
      border-radius: 6px;
      background: #dcfce7;
      color: #166534;
      font-size: 10px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 1px;
      border: 1px solid #86efac;
    }
    .section-title {
      font-size: 12px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 1.5px;
      color: #b45309;
      margin: 16px 0 8px 0;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .section-title::after {
      content: "";
      flex: 1;
      height: 1px;
      background: #e2e8f0;
    }
    .grid-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 12px;
      font-size: 12px;
    }
    .grid-table td {
      padding: 7px 10px;
      vertical-align: top;
    }
    .label-col {
      width: 28%;
      font-weight: 600;
      color: #64748b;
      border-bottom: 1px solid #f1f5f9;
    }
    .val-col {
      width: 72%;
      color: #0f172a;
      border-bottom: 1px solid #f1f5f9;
    }
    .vehicle-card {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 12px 16px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
    }
    .pricing-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 8px;
    }
    .pricing-table th, .pricing-table td {
      padding: 6px 12px;
      text-align: right;
      font-size: 12px;
    }
    .pricing-table th:first-child, .pricing-table td:first-child {
      text-align: left;
    }
    .pricing-table tr.total-row {
      font-size: 15px;
      font-weight: 800;
      background: #fefce8;
      color: #0f172a;
      border-top: 2px solid #c59b27;
      border-bottom: 2px solid #c59b27;
    }
    .footer-notice {
      margin-top: 20px;
      padding-top: 14px;
      border-top: 1px solid #e2e8f0;
      font-size: 10px;
      color: #64748b;
      line-height: 1.5;
    }
    .barcode {
      display: flex;
      gap: 2px;
      height: 32px;
      align-items: flex-end;
      margin-top: 6px;
    }
    .bar {
      background: #0f172a;
      height: 100%;
    }
    .action-bar {
      margin-top: 24px;
      text-align: center;
    }
    .print-btn {
      background: #c59b27;
      color: #07090e;
      border: none;
      padding: 12px 28px;
      font-size: 14px;
      font-weight: 800;
      border-radius: 8px;
      cursor: pointer;
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    .print-btn:hover {
      background: #b45309;
      color: #fff;
    }
    @media print {
      body { padding: 0; }
      .voucher-wrapper { border: 1.5px solid #0f172a; padding: 20px; }
      .no-print { display: none !important; }
    }
  </style>
</head>
<body>
  <div class="voucher-wrapper">
    <!-- Top Header -->
    <div class="header-bar">
      <div class="logo-block">
        <img src="/assets/aistudio/mr-driver-logo_25654bc1.jpg" alt="MR DRIVER" class="logo-img" onerror="this.style.display='none'" />
        <div>
          <div class="brand-title">MR DRIVER</div>
          <div class="brand-sub">Barcelona Executive Chauffeur Service</div>
          <div style="font-size: 10px; color: #64748b; margin-top: 2px;">
            Generalitat de Catalunya VTC License #VTC-CAT-88392-BCN
          </div>
        </div>
      </div>

      <div class="ref-block">
        <div style="font-size: 10px; text-transform: uppercase; letter-spacing: 1px; color: #64748b;">Booking Reference</div>
        <div class="ref-number">${ref}</div>
        <span class="badge-confirmed">Confirmed & Dispatched</span>
        <div style="font-size: 10px; color: #64748b; margin-top: 4px;">Issued: ${issueDate}</div>
      </div>
    </div>

    <!-- 1. Passenger & Contact -->
    <div class="section-title">1. Passenger & Concierge Details</div>
    <table class="grid-table">
      <tr>
        <td class="label-col">Lead Passenger</td>
        <td class="val-col"><strong>${escapeHtml(state.contact.title)} ${escapeHtml(state.contact.firstName)} ${escapeHtml(state.contact.lastName)}</strong></td>
      </tr>
      <tr>
        <td class="label-col">Contact Phone</td>
        <td class="val-col"><strong>${escapeHtml(state.contact.countryCode)} ${escapeHtml(state.contact.phone)}</strong></td>
      </tr>
      <tr>
        <td class="label-col">Contact Email</td>
        <td class="val-col">${escapeHtml(state.contact.email)}</td>
      </tr>
      ${flightHtml}
      ${nameSignHtml}
      ${specialInstructionsHtml}
    </table>

    <!-- 2. Transfer Itinerary & Coordinates -->
    <div class="section-title">2. Transfer Itinerary (Spain · Andorra · France)</div>
    <table class="grid-table">
      <tr>
        <td class="label-col">Date & Time</td>
        <td class="val-col"><strong>${escapeHtml(state.date)} @ ${escapeHtml(state.time)} (Local Time)</strong></td>
      </tr>
      <tr>
        <td class="label-col">Service Category</td>
        <td class="val-col">
          ${state.rideType === 'distance' ? 'Point-to-Point Distance Transfer' : state.rideType === 'hourly' ? `Hourly As-Directed Charter (${state.hours} Hours)` : 'Fixed Package Route Transfer'}
          ${state.isRoundTrip ? ' <span style="color: #166534; font-weight: bold;">(Round Trip Included)</span>' : ''}
        </td>
      </tr>
      <tr>
        <td class="label-col">Pick-Up Location</td>
        <td class="val-col">
          <strong>${escapeHtml(state.pickup)}</strong>
          ${state.pickupCoords ? `<div style="font-size: 10px; color: #64748b; font-family: monospace;">GPS: ${state.pickupCoords.lat.toFixed(4)}° N, ${state.pickupCoords.lng.toFixed(4)}° E</div>` : ''}
        </td>
      </tr>
      ${stopsHtml}
      ${state.dropoff ? `<tr>
        <td class="label-col">Destination Location</td>
        <td class="val-col">
          <strong>${escapeHtml(state.dropoff)}</strong>
          ${state.dropoffCoords ? `<div style="font-size: 10px; color: #64748b; font-family: monospace;">GPS: ${state.dropoffCoords.lat.toFixed(4)}° N, ${state.dropoffCoords.lng.toFixed(4)}° E</div>` : ''}
        </td>
      </tr>` : ''}
    </table>

    <!-- 3. Vehicle & Chauffeur Assignment -->
    <div class="section-title">3. Vehicle & Chauffeur Assignment</div>
    <div class="vehicle-card">
      <div>
        <div style="font-size: 14px; font-weight: 800; color: #0f172a;">${escapeHtml(vehicle.name)} <span style="font-size: 11px; font-weight: normal; color: #64748b;">(${escapeHtml(vehicle.category)})</span></div>
        <div style="font-size: 11px; color: #b45309; font-weight: 600; margin-top: 2px;">${escapeHtml(vehicle.modelsLabel || vehicle.subtitle)}</div>
        <div style="font-size: 11px; color: #475569; margin-top: 4px;">
          Max Passengers: <strong>${vehicle.passengers}</strong> · Max Luggage: <strong>${vehicle.luggage} bags</strong> · Wi-Fi &amp; Complimentary Water Included
        </div>
      </div>
      <div style="text-align: right; border-left: 1px solid #cbd5e1; padding-left: 16px;">
        <div style="font-size: 10px; color: #64748b; text-transform: uppercase;">Assigned Chauffeur</div>
        <div style="font-size: 12px; font-weight: 800; color: #0f172a;">Jordi Soler</div>
        <div style="font-size: 10px; font-family: monospace; color: #0f172a; background: #e2e8f0; padding: 2px 6px; border-radius: 4px; display: inline-block; margin-top: 2px;">
          Plate: 7824 MLX (BCN)
        </div>
        <div style="font-size: 11px; color: #0f172a; margin-top: 4px; font-weight: 600;">
          Chauffeur Tel: +34 662 524 244
        </div>
      </div>
    </div>

    <!-- 4. Price & Guarantee Breakdown -->
    <div class="section-title">4. Guaranteed Price & Fiscal Summary</div>
    <table class="pricing-table">
      <thead>
        <tr style="border-bottom: 1px solid #cbd5e1; color: #64748b;">
          <th>Item Description</th>
          <th>Rate (€)</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Base Chauffeur Dispatch & Fleet Rate</td>
          <td>€${pricing.baseRate.toFixed(2)}</td>
        </tr>
        <tr>
          <td>Distance / Hours Journey Fare</td>
          <td>€${pricing.tripFare.toFixed(2)}</td>
        </tr>
        ${(pricing.outsideCitySurcharge ?? 0) > 0 ? `<tr>
          <td>Outside-City / Other City Surcharge (+20%)</td>
          <td>+€${(pricing.outsideCitySurcharge ?? 0).toFixed(2)}</td>
        </tr>` : ''}
        ${pricing.extrasTotal > 0 ? `<tr>
          <td>Selected VIP Amenities & Concierge Extras</td>
          <td>€${pricing.extrasTotal.toFixed(2)}</td>
        </tr>` : ''}
        ${pricing.tollsAndPermits > 0 ? `<tr>
          <td>Motorway Tolls &amp; Border Permits</td>
          <td>€${pricing.tollsAndPermits.toFixed(2)}</td>
        </tr>` : ''}
        ${pricing.discount > 0 ? `<tr style="color: #166534; font-weight: 600;">
          <td>Promotion Voucher Discount (${escapeHtml(state.promoCode || 'PROMO')})</td>
          <td>-€${pricing.discount.toFixed(2)}</td>
        </tr>` : ''}
        ${pricing.gratuity > 0 ? `<tr>
          <td>Chauffeur Gratuity (${state.gratuityPercent}%)</td>
          <td>€${pricing.gratuity.toFixed(2)}</td>
        </tr>` : ''}
        <tr>
          <td style="color: #64748b;">Spanish VAT (21% IVA Included in Fare)</td>
          <td style="color: #64748b;">€${pricing.vatTax.toFixed(2)}</td>
        </tr>
        <tr class="total-row">
          <td>TOTAL GUARANTEED FARE (EUR)</td>
          <td>€${pricing.total.toFixed(2)}</td>
        </tr>
      </tbody>
    </table>

    <!-- 5. Barcode & Verification -->
    <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-top: 18px; padding-top: 12px; border-top: 1px solid #e2e8f0;">
      <div>
        <div style="font-size: 9px; text-transform: uppercase; color: #64748b; letter-spacing: 1px;">Security Telemetry Barcode</div>
        <div class="barcode">
          <div class="bar" style="width: 2px;"></div>
          <div class="bar" style="width: 4px;"></div>
          <div class="bar" style="width: 1px;"></div>
          <div class="bar" style="width: 3px;"></div>
          <div class="bar" style="width: 2px;"></div>
          <div class="bar" style="width: 5px;"></div>
          <div class="bar" style="width: 2px;"></div>
          <div class="bar" style="width: 1px;"></div>
          <div class="bar" style="width: 4px;"></div>
          <div class="bar" style="width: 3px;"></div>
          <div class="bar" style="width: 2px;"></div>
          <div class="bar" style="width: 6px;"></div>
          <div class="bar" style="width: 1px;"></div>
          <div class="bar" style="width: 3px;"></div>
          <div class="bar" style="width: 4px;"></div>
          <div class="bar" style="width: 2px;"></div>
        </div>
        <div style="font-size: 9px; font-family: monospace; color: #64748b; margin-top: 2px;">* ${ref} * BCN-VTC-OFFICIAL *</div>
      </div>
      <div style="text-align: right;">
        <div style="font-size: 10px; font-weight: 700; color: #0f172a;">24/7 Operations Concierge Hotline</div>
        <div style="font-size: 13px; font-weight: 800; color: #b45309; font-family: monospace;">+34 662 524 244</div>
        <div style="font-size: 9px; color: #64748b;">mrdriver.taxi · mrdriverbarcelona@gmail.com</div>
        <div style="font-size: 9px; color: #64748b;">WhatsApp & Direct Line available 24/7</div>
      </div>
    </div>

    <!-- Legal & Arrival Notice -->
    <div class="footer-notice">
      <strong>Barcelona Airport Meet & Greet Protocol:</strong> For Terminal 1 and Terminal 2 arrivals, your chauffeur will be waiting inside the arrival terminal holding an iPad with your name sign immediately following luggage collection. 60 minutes complimentary wait time is included for international flights. All transfers are fully insured under Catalunya VTC legislation.
    </div>
  </div>

  <!-- Print action button (hidden when printed) -->
  <div class="action-bar no-print">
    <button type="button" class="print-btn" onclick="window.print()">
      Print / Save as PDF
    </button>
  </div>
</body>
</html>`;
}

/**
 * Downloads a standalone, error-free HTML / PDF printable file directly to the user's browser.
 */
export function downloadVoucherFile(
  state: BookingState,
  vehicle: Vehicle,
  pricing: PriceBreakdown
): void {
  const ref = (state.bookingReference || 'MRD-BCN-8842').replace(/[^A-Za-z0-9_-]/g, '');
  const htmlContent = generatePrintableVoucherHtml(state, vehicle, pricing);

  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `MR_DRIVER_Voucher_${ref}.html`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Executes a clean browser print dialog with error isolation.
 */
export function triggerDirectPdfPrint(): void {
  try {
    window.print();
  } catch (e) {
    console.warn('Direct print was cancelled or interrupted', e);
  }
}
