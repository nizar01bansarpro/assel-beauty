const SHEET_NAME = 'Orders';

function doPost(e) {
  try {
    const payload = JSON.parse(e.postData.contents || '{}');
    const expectedSecret = PropertiesService.getScriptProperties().getProperty('WEBHOOK_SECRET');

    if (!expectedSecret || payload.secret !== expectedSecret) {
      return jsonResponse({ ok: false, error: 'UNAUTHORIZED' }, 401);
    }

    if (!payload.order) {
      return jsonResponse({ ok: false, error: 'MISSING_ORDER' }, 400);
    }

    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
    if (!sheet) {
      return jsonResponse({ ok: false, error: 'SHEET_NOT_FOUND' }, 500);
    }

    const order = payload.order;
    const receivedAt = new Date().toISOString();

    const row = [
      value(order.order_number),
      value(order.created_at),
      value(order.status),
      order.is_test_order ? 'TRUE' : 'FALSE',
      value(order.customer_name),
      value(order.phone_raw),
      value(order.phone_normalized),
      json(order.items),
      json(order.upsell),
      value(order.subtotal),
      value(order.shipping),
      value(order.cod_total),
      value(order.currency || 'MAD'),
      value(order.utm_source),
      value(order.utm_medium),
      value(order.utm_campaign),
      value(order.utm_content),
      value(order.utm_term),
      value(order.landing_page),
      value(order.referrer),
      value(order.source_platform),
      value(order.fbclid),
      value(order.ttclid),
      value(order.sc_click_id),
      value(order.event_id),
      value(order.fraud_country),
      value(order.fraud_risk_score),
      value(order.fraud_decision),
      json(order.fraud_reasons),
      value(order.confirmation_status || 'pending'),
      value(order.delivery_status || 'not_sent'),
      value(order.call_notes),
      value(order.assigned_to),
      receivedAt,
      value(order.backend_order_id),
      value(order.notes)
    ];

    sheet.appendRow(row);

    return jsonResponse({
      ok: true,
      order_number: order.order_number,
      received_at: receivedAt
    }, 200);
  } catch (error) {
    return jsonResponse({
      ok: false,
      error: 'SERVER_ERROR',
      message: String(error && error.message ? error.message : error)
    }, 500);
  }
}

function value(input) {
  if (input === null || input === undefined) return '';
  return String(input);
}

function json(input) {
  if (input === null || input === undefined) return '';
  return JSON.stringify(input);
}

function jsonResponse(body, statusCode) {
  return ContentService
    .createTextOutput(JSON.stringify(body))
    .setMimeType(ContentService.MimeType.JSON);
}
