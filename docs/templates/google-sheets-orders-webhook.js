/**
 * Assel Beauty Google Sheets Orders Webhook
 *
 * Deploy as a Google Apps Script Web App:
 * - Execute as: Me
 * - Who has access: Anyone with the link
 *
 * Script Properties required:
 * - WEBHOOK_SECRET: same value as backend GOOGLE_SHEETS_WEBHOOK_SECRET
 * - SHEET_NAME: Orders
 */

function doPost(e) {
  try {
    var props = PropertiesService.getScriptProperties();
    var expectedSecret = props.getProperty('WEBHOOK_SECRET');
    var sheetName = props.getProperty('SHEET_NAME') || 'Orders';

    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse(400, { ok: false, error: 'missing_body' });
    }

    var payload = JSON.parse(e.postData.contents);

    if (!expectedSecret || payload.secret !== expectedSecret) {
      return jsonResponse(401, { ok: false, error: 'unauthorized' });
    }

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(sheetName);
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
      sheet.appendRow(getHeaders());
    }

    ensureHeaders(sheet);

    var order = payload.order || {};
    sheet.appendRow(toRow(order));

    return jsonResponse(200, { ok: true });
  } catch (err) {
    return jsonResponse(500, { ok: false, error: String(err && err.message ? err.message : err) });
  }
}

function getHeaders() {
  return [
    'received_at',
    'public_order_id',
    'backend_order_id',
    'status',
    'is_test',
    'customer_name',
    'phone_e164',
    'phone_national',
    'items_summary',
    'subtotal_mad',
    'shipping_mad',
    'discount_mad',
    'total_mad',
    'currency',
    'payment_method',
    'fraud_status',
    'fraud_score',
    'fraud_reasons',
    'ip_country',
    'ip_address',
    'user_agent',
    'utm_source',
    'utm_medium',
    'utm_campaign',
    'utm_content',
    'utm_term',
    'fbclid',
    'ttclid',
    'snap_click_id',
    'meta_event_id',
    'tiktok_event_id',
    'snap_event_id',
    'landing_page',
    'referrer',
    'confirmation_status',
    'confirmation_notes',
    'call_attempts',
    'confirmed_at',
    'assigned_agent'
  ];
}

function ensureHeaders(sheet) {
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(getHeaders());
    return;
  }

  var current = sheet.getRange(1, 1, 1, Math.max(sheet.getLastColumn(), 1)).getValues()[0];
  if (String(current[0] || '') !== 'received_at') {
    sheet.insertRowBefore(1);
    sheet.getRange(1, 1, 1, getHeaders().length).setValues([getHeaders()]);
  }
}

function toRow(order) {
  var tracking = order.tracking || {};
  var utm = tracking.utm || {};
  var clickIds = tracking.click_ids || {};
  var eventIds = tracking.event_ids || {};
  var fraud = order.fraud || {};
  var items = order.items || [];

  return [
    new Date(),
    order.public_order_id || '',
    order.id || '',
    order.status || 'new',
    Boolean(order.is_test),
    order.customer_name || '',
    order.phone_e164 || '',
    order.phone_national || '',
    summarizeItems(items),
    order.subtotal_mad || 0,
    order.shipping_mad || 0,
    order.discount_mad || 0,
    order.total_mad || 0,
    order.currency || 'MAD',
    order.payment_method || 'cod',
    fraud.status || '',
    fraud.score || '',
    JSON.stringify(fraud.reasons || []),
    fraud.ip_country || '',
    order.ip_address || '',
    order.user_agent || '',
    utm.source || '',
    utm.medium || '',
    utm.campaign || '',
    utm.content || '',
    utm.term || '',
    clickIds.fbclid || '',
    clickIds.ttclid || '',
    clickIds.snap_click_id || '',
    eventIds.meta || eventIds.purchase || '',
    eventIds.tiktok || eventIds.purchase || '',
    eventIds.snap || eventIds.purchase || '',
    tracking.landing_page || '',
    tracking.referrer || '',
    order.is_test ? 'test' : 'new',
    '',
    0,
    '',
    ''
  ];
}

function summarizeItems(items) {
  return items.map(function (item) {
    return [
      item.product_name_ar || item.product_id || '',
      'x' + (item.quantity || 1),
      item.offer_label_ar || item.offer_id || '',
      (item.total_price_mad || 0) + ' MAD',
      item.is_upsell ? 'upsell' : ''
    ].filter(Boolean).join(' ');
  }).join(' | ');
}

function jsonResponse(statusCode, body) {
  return ContentService
    .createTextOutput(JSON.stringify(body))
    .setMimeType(ContentService.MimeType.JSON);
}
