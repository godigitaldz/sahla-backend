import { supabaseAdmin } from '../config/supabase.js';
import { supabasePushGateway } from '../modules/notifications/supabasePushGateway.js';

const MAX_ATTEMPTS = 3;

const STATUS_LABELS_AR = {
  confirmed: 'تم تأكيد الطلب',
  preparing: 'جاري تحضير الطلب',
  ready: 'الطلب جاهز',
  picked_up: 'تم استلام الطلب من طرف عامل التوصيل',
  delivered: 'تم توصيل الطلب',
  cancelled: 'تم إلغاء الطلب',
};

export function buildCustomerStatusPushPayload(row) {
  const status = String(row.status || '').toLowerCase().trim();
  const orderId = String(row.order_id || '').trim();
  const orderNumber = String(row.order_number || row.payload?.order_number || '').trim();
  const cancelReason = String(row.payload?.cancel_reason || '').trim();

  let type = 'order_status';
  let title = 'تحديث حالة الطلب';
  let body = `تم تحديث حالة الطلب رقم #${orderNumber} إلى: ${STATUS_LABELS_AR[status] || status}.`;

  if (status === 'delivered') {
    type = 'order_review';
    title = 'كيف كان طلبك؟';
    body = `تم توصيل الطلب رقم #${orderNumber}. قيّم وجبتك والمطعم والتوصيل.`;
  } else if (status === 'cancelled') {
    type = 'order_cancelled_by_restaurant';
    title = 'تم إلغاء الطلب';
    body = cancelReason || 'تم إلغاء الطلب من طرف المطعم.';
  } else if (status === 'confirmed') {
    title = 'تم قبول طلبك';
  } else if (status === 'preparing') {
    title = 'جاري تحضير طلبك';
  } else if (status === 'ready') {
    title = 'طلبك جاهز';
  } else if (status === 'picked_up') {
    title = 'طلبك في الطريق';
  }

  return {
    type,
    title,
    body,
    data: {
      type,
      order_id: orderId,
      order_number: orderNumber,
      status,
      dispatch_key: row.dedupe_key,
      in_app_dedupe_key: `notif:${type}:${orderId}:${status}`,
      ...(status === 'delivered' ? { navigate_to: 'order_review' } : {}),
      ...(status === 'cancelled' ? { cancel_reason: cancelReason, flow: 'restaurant_order_cancel' } : {}),
    },
  };
}

function parseCanaryAllowlist() {
  const raw = String(process.env.ORDER_STATUS_PUSH_CANARY_USER_IDS ?? '').trim();
  if (!raw) return null;
  const ids = raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return ids.length > 0 ? new Set(ids) : null;
}

export async function runCustomerOrderStatusOutboxDrainerOnce({ logger = console } = {}) {
  const stats = {
    processed: 0,
    sent: 0,
    skipped_canary: 0,
    failed: 0,
    skipped: false,
  };

  const enabled = ['1', 'true', 'yes', 'on'].includes(
    String(process.env.SERVER_ORDER_STATUS_PUSH ?? 'false').trim().toLowerCase(),
  );
  if (!enabled) {
    stats.skipped = true;
    stats.reason = 'server_order_status_push_disabled';
    return stats;
  }

  const canarySet = parseCanaryAllowlist();
  const nowIso = new Date().toISOString();

  const { data: rows, error: fetchErr } = await supabaseAdmin
    .from('customer_order_status_outbox')
    .select('id, order_id, customer_id, order_number, status, dedupe_key, payload, attempt_count')
    .is('processed_at', null)
    .or(`next_retry_at.is.null,next_retry_at.lte.${nowIso}`)
    .order('created_at', { ascending: true })
    .limit(25);

  if (fetchErr) {
    stats.skipped = true;
    stats.reason = fetchErr.message;
    return stats;
  }

  if (!rows || rows.length === 0) {
    return stats;
  }

  for (const row of rows) {
    const attemptCount = Number(row.attempt_count ?? 0) + 1;

    if (canarySet && !canarySet.has(String(row.customer_id))) {
      await supabaseAdmin
        .from('customer_order_status_outbox')
        .update({
          processed_at: nowIso,
          attempt_count: attemptCount,
          last_error: 'skipped_not_in_canary',
        })
        .eq('id', row.id);
      stats.skipped_canary += 1;
      stats.processed += 1;
      continue;
    }

    try {
      const msg = buildCustomerStatusPushPayload(row);
      const res = await supabasePushGateway.sendPush({
        userIds: [row.customer_id],
        title: msg.title,
        body: msg.body,
        data: msg.data,
        persistNotification: true,
      });

      const raw = res.raw || {};
      const accepted = res.total_sent > 0 || raw.skipped === true;
      const isTerminalNoRetry =
        raw.delivery_status === 'no_eligible_tokens' ||
        (raw.delivery_status === 'failed' && raw.retryable === false);

      if (accepted || isTerminalNoRetry || attemptCount >= MAX_ATTEMPTS) {
        await supabaseAdmin
          .from('customer_order_status_outbox')
          .update({
            processed_at: new Date().toISOString(),
            attempt_count: attemptCount,
            last_error: accepted ? null : (raw.reason || res.error || 'terminal_or_max_retries'),
          })
          .eq('id', row.id);
        if (accepted) stats.sent += 1;
        else stats.failed += 1;
        stats.processed += 1;
      } else {
        const nextRetryAt = new Date(Date.now() + 60_000 * attemptCount).toISOString();
        await supabaseAdmin
          .from('customer_order_status_outbox')
          .update({
            attempt_count: attemptCount,
            last_error: raw.reason || res.error || 'retryable_failure',
            next_retry_at: nextRetryAt,
          })
          .eq('id', row.id);
        stats.failed += 1;
      }
    } catch (err) {
      logger.warn?.(`[customer-status-drainer] row=${row.id} error:`, err?.message);
      const isFinal = attemptCount >= MAX_ATTEMPTS;
      await supabaseAdmin
        .from('customer_order_status_outbox')
        .update({
          attempt_count: attemptCount,
          last_error: err?.message || 'unexpected_error',
          ...(isFinal
            ? { processed_at: new Date().toISOString() }
            : { next_retry_at: new Date(Date.now() + 60_000 * attemptCount).toISOString() }),
        })
        .eq('id', row.id);
      stats.failed += 1;
    }
  }

  return stats;
}
