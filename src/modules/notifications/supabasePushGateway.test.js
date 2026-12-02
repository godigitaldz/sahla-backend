import test from 'node:test';
import assert from 'node:assert/strict';

import { SupabasePushGateway } from './supabasePushGateway.js';

test('SupabasePushGateway surfaces partial_failures and respects GATEWAY_REPORT_PARTIAL_FAILURES flag', async () => {
  const originalFetch = globalThis.fetch;
  const prevUrl = process.env.SUPABASE_URL;
  const prevSecret = process.env.PUSH_NOTIFICATION_INTERNAL_SECRET;
  const prevFlag = process.env.GATEWAY_REPORT_PARTIAL_FAILURES;

  process.env.SUPABASE_URL = 'https://example.supabase.co';
  process.env.PUSH_NOTIFICATION_INTERNAL_SECRET = 'test-secret';

  let callCount = 0;
  globalThis.fetch = async () => {
    callCount += 1;
    if (callCount === 1) {
      return new Response(
        JSON.stringify({ success: true, summary: { total_sent: 45 } }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    }
    return new Response(
      JSON.stringify({ error: 'upstream_500' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } },
    );
  };

  try {
    const gateway = new SupabasePushGateway();
    const ids = Array.from({ length: 46 }, (_, i) => `user-${i}`);

    // Flag OFF: backward-compatible error: null on partial success, partial_failures populated
    delete process.env.GATEWAY_REPORT_PARTIAL_FAILURES;
    callCount = 0;
    const offRes = await gateway.sendPush({ userIds: ids, title: 't', body: 'b' });
    assert.equal(offRes.success, true);
    assert.equal(offRes.total_sent, 45);
    assert.equal(offRes.error, null);
    assert.equal(offRes.partial_failures.length, 1);
    assert.equal(offRes.chunk_outcomes.length, 2);

    // Flag ON: error summarizes partial failures even when anySuccess is true
    process.env.GATEWAY_REPORT_PARTIAL_FAILURES = 'true';
    callCount = 0;
    const onRes = await gateway.sendPush({ userIds: ids, title: 't', body: 'b' });
    assert.equal(onRes.success, true);
    assert.equal(onRes.total_sent, 45);
    assert.match(onRes.error, /partial_chunk_failures\(1\/2\)/);
    assert.equal(onRes.partial_failures.length, 1);
  } finally {
    globalThis.fetch = originalFetch;
    if (prevUrl === undefined) delete process.env.SUPABASE_URL;
    else process.env.SUPABASE_URL = prevUrl;
    if (prevSecret === undefined) delete process.env.PUSH_NOTIFICATION_INTERNAL_SECRET;
    else process.env.PUSH_NOTIFICATION_INTERNAL_SECRET = prevSecret;
    if (prevFlag === undefined) delete process.env.GATEWAY_REPORT_PARTIAL_FAILURES;
    else process.env.GATEWAY_REPORT_PARTIAL_FAILURES = prevFlag;
  }
});
