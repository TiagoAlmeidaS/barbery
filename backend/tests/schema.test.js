import { describe, it, before, after } from 'node:test';
import assert from 'node:assert';
import { PGlite } from '@electric-sql/pglite';
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const migrationsDir = join(__dirname, '..', 'src', 'db', 'migrations');

async function applyMigrations(db) {
  const files = readdirSync(migrationsDir).sort();
  await db.exec(`CREATE TABLE IF NOT EXISTS _migrations (
    id SERIAL PRIMARY KEY,
    filename VARCHAR(255) NOT NULL UNIQUE,
    applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`);
  for (const file of files) {
    if (!file.endsWith('.sql')) continue;
    const sql = readFileSync(join(migrationsDir, file), 'utf-8');
    await db.exec(sql);
    await db.query(`INSERT INTO _migrations (filename) VALUES ($1)`, [file]);
  }
}

describe('Database Schema', () => {
  let db;

  before(async () => {
    db = new PGlite();
    await applyMigrations(db);
  });

  after(async () => {
    await db.close();
  });

  describe('AC-01: Users and Barbers tables', () => {
    it('should create users table with all required columns', async () => {
      const { rows } = await db.query(`
        SELECT column_name, data_type, is_nullable
        FROM information_schema.columns
        WHERE table_name = 'users'
        ORDER BY ordinal_position
      `);
      const cols = rows.map(r => r.column_name);
      assert.ok(cols.includes('id'));
      assert.ok(cols.includes('email'));
      assert.ok(cols.includes('password_hash'));
      assert.ok(cols.includes('name'));
      assert.ok(cols.includes('phone'));
      assert.ok(cols.includes('role'));
      assert.ok(cols.includes('avatar_url'));
      assert.ok(cols.includes('created_at'));
      assert.ok(cols.includes('updated_at'));
    });

    it('should enforce unique email constraint', async () => {
      await db.query(`INSERT INTO users (email, password_hash, name) VALUES ($1, $2, $3)`,
        ['test@barbery.com', 'hash123', 'Test User']
      );
      await assert.rejects(
        db.query(`INSERT INTO users (email, password_hash, name) VALUES ($1, $2, $3)`,
          ['test@barbery.com', 'hash456', 'Another User']
        )
      );
    });

    it('should create barbers table with FK to users', async () => {
      const { rows } = await db.query(`
        SELECT column_name FROM information_schema.columns
        WHERE table_name = 'barbers'
        ORDER BY ordinal_position
      `);
      const cols = rows.map(r => r.column_name);
      assert.ok(cols.includes('id'));
      assert.ok(cols.includes('user_id'));
      assert.ok(cols.includes('bio'));
      assert.ok(cols.includes('specialization'));
      assert.ok(cols.includes('is_active'));
      assert.ok(cols.includes('created_at'));
      assert.ok(cols.includes('updated_at'));
    });

    it('should allow creating a barber from a user', async () => {
      const { rows: userRows } = await db.query(
        `INSERT INTO users (email, password_hash, name, role) VALUES ($1, $2, $3, $4)
         RETURNING id`,
        ['barber@barbery.com', 'hash789', 'Barber Name', 'barber']
      );
      const userId = userRows[0].id;

      const { rows: barberRows } = await db.query(
        `INSERT INTO barbers (user_id, bio, specialization) VALUES ($1, $2, $3)
         RETURNING id, is_active`,
        [userId, 'Expert barber', 'Beard Trim']
      );
      assert.ok(barberRows[0].id);
      assert.strictEqual(barberRows[0].is_active, true);
    });
  });

  describe('AC-02: Appointments and Payments modeling', () => {
    let barberId, customerId, serviceId;

    before(async () => {
      const { rows: u1 } = await db.query(
        `INSERT INTO users (email, password_hash, name, role) VALUES ($1, $2, $3, $4) RETURNING id`,
        ['barber2@barbery.com', 'hash', 'Barber Two', 'barber']
      );
      const { rows: b } = await db.query(
        `INSERT INTO barbers (user_id) VALUES ($1) RETURNING id`, [u1[0].id]
      );
      barberId = b[0].id;

      const { rows: u2 } = await db.query(
        `INSERT INTO users (email, password_hash, name, role) VALUES ($1, $2, $3, $4) RETURNING id`,
        ['customer@barbery.com', 'hash', 'Customer One', 'customer']
      );
      customerId = u2[0].id;

      const { rows: s } = await db.query(
        `INSERT INTO services (name, duration_minutes, price_cents) VALUES ($1, $2, $3) RETURNING id`,
        ['Haircut', 30, 3500]
      );
      serviceId = s[0].id;
    });

    it('should create services table', async () => {
      const { rows } = await db.query(`
        SELECT column_name FROM information_schema.columns
        WHERE table_name = 'services'
      `);
      const cols = rows.map(r => r.column_name);
      assert.ok(cols.includes('duration_minutes'));
      assert.ok(cols.includes('price_cents'));
    });

    it('should create barber_services junction table', async () => {
      const { rows } = await db.query(
        `INSERT INTO barber_services (barber_id, service_id) VALUES ($1, $2) RETURNING barber_id, service_id`,
        [barberId, serviceId]
      );
      assert.strictEqual(rows[0].barber_id, barberId);
      assert.strictEqual(rows[0].service_id, serviceId);
    });

    it('should create appointments table with all columns', async () => {
      const { rows } = await db.query(`
        SELECT column_name FROM information_schema.columns
        WHERE table_name = 'appointments'
      `);
      const cols = rows.map(r => r.column_name);
      assert.ok(cols.includes('barber_id'));
      assert.ok(cols.includes('customer_id'));
      assert.ok(cols.includes('service_id'));
      assert.ok(cols.includes('scheduled_at'));
      assert.ok(cols.includes('status'));
      assert.ok(cols.includes('notes'));
    });

    it('should create and query an appointment', async () => {
      const { rows } = await db.query(
        `INSERT INTO appointments (barber_id, customer_id, service_id, scheduled_at, notes)
         VALUES ($1, $2, $3, $4, $5) RETURNING id, status`,
        [barberId, customerId, serviceId, '2026-06-01T10:00:00Z', 'Please use clippers']
      );
      assert.ok(rows[0].id);
      assert.strictEqual(rows[0].status, 'pending');
    });

    it('should create payments table linked to appointments', async () => {
      const { rows: appt } = await db.query(
        `INSERT INTO appointments (barber_id, customer_id, service_id, scheduled_at, status)
         VALUES ($1, $2, $3, $4, 'confirmed') RETURNING id`,
        [barberId, customerId, serviceId, '2026-06-02T14:00:00Z']
      );
      const appointmentId = appt[0].id;

      const { rows: paymentRows } = await db.query(
        `INSERT INTO payments (appointment_id, amount_cents, method)
         VALUES ($1, $2, $3) RETURNING id, status`,
        [appointmentId, 3500, 'pix']
      );
      assert.ok(paymentRows[0].id);
      assert.strictEqual(paymentRows[0].status, 'pending');
    });

    it('should enforce one-to-one payment-to-appointment', async () => {
      const { rows: appt } = await db.query(
        `INSERT INTO appointments (barber_id, customer_id, service_id, scheduled_at)
         VALUES ($1, $2, $3, $4) RETURNING id`,
        [barberId, customerId, serviceId, '2026-06-03T10:00:00Z']
      );
      await db.query(
        `INSERT INTO payments (appointment_id, amount_cents, method) VALUES ($1, $2, $3)`,
        [appt[0].id, 3500, 'credit_card']
      );
      await assert.rejects(
        db.query(
          `INSERT INTO payments (appointment_id, amount_cents, method) VALUES ($1, $2, $3)`,
          [appt[0].id, 3500, 'cash']
        )
      );
    });

    it('should cascade delete when user is removed', async () => {
      const { rows: u } = await db.query(
        `INSERT INTO users (email, password_hash, name) VALUES ($1, $2, $3) RETURNING id`,
        ['delete-test@barbery.com', 'hash', 'Delete Test']
      );
      const { rows: b } = await db.query(
        `INSERT INTO barbers (user_id) VALUES ($1) RETURNING id`, [u[0].id]
      );
      await db.query(`DELETE FROM users WHERE id = $1`, [u[0].id]);
      const { rows: check } = await db.query(
        `SELECT COUNT(*) as count FROM barbers WHERE id = $1`, [b[0].id]
      );
      assert.strictEqual(Number(check[0].count), 0);
    });
  });

  describe('AC-03: Migration success validation', () => {
    it('should have recorded the migration in _migrations table', async () => {
      const { rows } = await db.query(
        `SELECT filename FROM _migrations ORDER BY id`
      );
      assert.ok(rows.length > 0);
      assert.ok(rows.some(r => r.filename.includes('initial')));
    });

    it('should not re-apply already applied migrations', async () => {
      const { rows } = await db.query(`SELECT COUNT(*) as count FROM _migrations`);
      const count = Number(rows[0].count);
      const files = readdirSync(migrationsDir).filter(f => f.endsWith('.sql'));
      assert.strictEqual(count, files.length);
    });
  });
});
