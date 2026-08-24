import { deliverRentalRequestNotification } from '../../src/server/rental-notification.mjs'

const BATCH_SIZE = 20

export async function processRentalOperations(env, now = new Date()) {
  const nowIso = now.toISOString()
  const result = await env.DB.prepare(`
    SELECT
      o.request_id, o.attempt_count,
      r.applicant_name, r.contact, r.requested_start_date, r.requested_end_date,
      r.support_program, r.project_description
    FROM rental_notification_outbox o
    JOIN rental_requests r ON r.id = o.request_id
    WHERE o.status = 'pending' AND o.next_attempt_at <= ? AND r.deleted_at IS NULL
    ORDER BY o.next_attempt_at ASC
    LIMIT ?
  `).bind(nowIso, BATCH_SIZE).all()

  for (const row of result.results || []) {
    await deliverRentalRequestNotification({
      db: env.DB,
      email: env.RENTAL_NOTIFICATION_EMAIL,
      request: {
        id: row.request_id,
        applicantName: row.applicant_name,
        contact: row.contact,
        requestedStartDate: row.requested_start_date,
        requestedEndDate: row.requested_end_date,
        supportProgram: row.support_program,
        projectDescription: row.project_description,
      },
      adminUrl: 'https://spaceddf.xyz/admin',
      now: () => nowIso,
      attemptCount: Number(row.attempt_count || 0) + 1,
    })
  }

  const purgeResult = await env.DB.batch([
    env.DB.prepare(`
      DELETE FROM rental_notification_outbox
      WHERE request_id IN (SELECT id FROM rental_requests WHERE purge_after <= ?)
    `).bind(nowIso),
    env.DB.prepare(`
      DELETE FROM rental_status_history
      WHERE request_id IN (SELECT id FROM rental_requests WHERE purge_after <= ?)
    `).bind(nowIso),
    env.DB.prepare('DELETE FROM rental_requests WHERE purge_after <= ?').bind(nowIso),
  ])

  const contentsPurged = await processDueContentPurge(env, nowIso)

  return {
    notificationsProcessed: (result.results || []).length,
    requestsPurged: purgeResult[2]?.meta?.changes || 0,
    contentsPurged,
  }
}

export async function processDueContentPurge(env, nowIso, batchSize = BATCH_SIZE) {
  if (!env.CONTENT_ASSETS) return 0
  const due = await env.DB.prepare(`
    SELECT id FROM contents
    WHERE deleted_at IS NOT NULL AND purge_after IS NOT NULL AND purge_after <= ?
    ORDER BY purge_after ASC
    LIMIT ?
  `).bind(nowIso, batchSize).all()
  let purged = 0

  for (const content of due.results || []) {
    const assets = await env.DB.prepare(`
      SELECT r2_key_original, r2_key_web, r2_key_thumbnail
      FROM content_assets WHERE content_id=?
    `).bind(content.id).all()
    const keys = (assets.results || [])
      .flatMap(asset => [asset.r2_key_original, asset.r2_key_web, asset.r2_key_thumbnail])
      .filter(Boolean)
    try {
      if (keys.length) await env.CONTENT_ASSETS.delete(keys)
      await env.DB.batch([
        env.DB.prepare('DELETE FROM content_publications WHERE content_id=?').bind(content.id),
        env.DB.prepare('DELETE FROM content_credits WHERE content_id=?').bind(content.id),
        env.DB.prepare('DELETE FROM content_slug_history WHERE content_id=?').bind(content.id),
        env.DB.prepare('DELETE FROM content_assets WHERE content_id=?').bind(content.id),
        env.DB.prepare(`DELETE FROM contents WHERE id=? AND deleted_at IS NOT NULL AND purge_after <= ?`)
          .bind(content.id, nowIso),
      ])
      purged += 1
    } catch (error) {
      // Leave the rows in place so the next scheduled run can retry safely.
      console.error('content purge deferred', content.id, error?.message || error)
    }
  }
  return purged
}

export default {
  async scheduled(_controller, env, ctx) {
    ctx.waitUntil(processRentalOperations(env))
  },
}
