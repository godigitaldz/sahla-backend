import test from 'node:test';
import assert from 'node:assert/strict';

process.env.SUPABASE_URL = process.env.SUPABASE_URL || 'https://example.supabase.co';
process.env.SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || 'dummy-anon-key';
process.env.SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || 'dummy-service-role-key';

const { buildCustomerStatusPushPayload } = await import('./customerOrderStatusOutboxDrainer.js');

test('buildCustomerStatusPushPayload maps statuses to exact Flutter-compatible types', () => {
  const orderId = '11111111-1111-1111-1111-111111111111';

  const delivered = buildCustomerStatusPushPayload({
    order_id: orderId,
    order_number: '101',
    status: 'delivered',
    dedupe_key: `order:${orderId}:status:delivered:2`,
  });
  assert.equal(delivered.type, 'order_review');
  assert.equal(delivered.data.status, 'delivered');
  assert.equal(delivered.data.navigate_to, 'order_review');

  const cancelled = buildCustomerStatusPushPayload({
    order_id: orderId,
    order_number: '101',
    status: 'cancelled',
    dedupe_key: `order:${orderId}:status:cancelled:2`,
    payload: { cancel_reason: 'نفدت الكمية' },
  });
  assert.equal(cancelled.type, 'order_cancelled_by_restaurant');
  assert.equal(cancelled.data.status, 'cancelled');
  assert.equal(cancelled.data.cancel_reason, 'نفدت الكمية');

  const preparing = buildCustomerStatusPushPayload({
    order_id: orderId,
    order_number: '101',
    status: 'preparing',
    dedupe_key: `order:${orderId}:status:preparing:1`,
  });
  assert.equal(preparing.type, 'order_status');
  assert.equal(preparing.data.status, 'preparing');
});
