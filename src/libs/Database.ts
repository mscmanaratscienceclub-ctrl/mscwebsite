import { readFile } from 'node:fs/promises';
import { Pool } from 'pg';
import type { PoolClient } from 'pg';
import { Env } from '@/libs/Env';

/** A value a statement can bind to a placeholder. */
export type SqlValue = string | number | boolean | null | Date;

type Row = Record<string, unknown>;

/** A database handle the query helpers above run against. */
type Driver = {
  query: (sql: string, args: SqlValue[]) => Promise<Row[]>;
  batch: (statements: { sql: string; args: SqlValue[] }[]) => Promise<void>;
};

// A single driver must survive module reloads while the dev server runs.
const globalForDatabase: typeof globalThis & { mscDatabase?: Promise<Driver> } = globalThis;

/**
 * Rewrites `?` placeholders to the `$1` form Postgres binds positionally.
 * @param sql - Statement using the shorthand placeholders of the app.
 * @returns The statement with numbered placeholders.
 */
function numberOfPlaceholders(sql: string) {
  let index = 0;
  let quoted = false;
  let out = '';
  for (const character of sql) {
    if (character === "'") {
      quoted = !quoted;
    }
    if (character === '?' && !quoted) {
      index += 1;
      out += `$${index}`;
      continue;
    }
    out += character;
  }
  return out;
}

/**
 * Converts a bound value into something the driver sends as a single column.
 * @param value - Value bound by a caller.
 * @returns A string, number, boolean or null.
 */
function toParameter(value: SqlValue) {
  if (value instanceof Date) {
    return value.toISOString();
  }
  if (value === null || typeof value !== 'object') {
    return value;
  }
  return JSON.stringify(value);
}

/**
 * Restores the string and date forms the app reads from a stored row.
 * @param row - Row as the driver decoded it.
 * @returns The row with JSON and timestamps held as text.
 */
function toAppRow(row: Row) {
  const out: Row = {};
  for (const [key, value] of Object.entries(row)) {
    if (value instanceof Date) {
      out[key] = value.toISOString();
    } else if (value !== null && typeof value === 'object') {
      out[key] = JSON.stringify(value);
    } else {
      out[key] = value;
    }
  }
  return out;
}

function parameters(args: SqlValue[]) {
  return args.map((value) => toParameter(value));
}

/**
 * Root certificate Supabase signs its pooler certificates with, which Node's
 * bundled trust store does not ship; trusting it keeps TLS verification on.
 */
const supabaseRootCa = `-----BEGIN CERTIFICATE-----
MIIDxDCCAqygAwIBAgIUbLxMod62P2ktCiAkxnKJwtE9VPYwDQYJKoZIhvcNAQEL
BQAwazELMAkGA1UEBhMCVVMxEDAOBgNVBAgMB0RlbHdhcmUxEzARBgNVBAcMCk5l
dyBDYXN0bGUxFTATBgNVBAoMDFN1cGFiYXNlIEluYzEeMBwGA1UEAwwVU3VwYWJh
c2UgUm9vdCAyMDIxIENBMB4XDTIxMDQyODEwNTY1M1oXDTMxMDQyNjEwNTY1M1ow
azELMAkGA1UEBhMCVVMxEDAOBgNVBAgMB0RlbHdhcmUxEzARBgNVBAcMCk5ldyBD
YXN0bGUxFTATBgNVBAoMDFN1cGFiYXNlIEluYzEeMBwGA1UEAwwVU3VwYWJhc2Ug
Um9vdCAyMDIxIENBMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAqQXW
QyHOB+qR2GJobCq/CBmQ40G0oDmCC3mzVnn8sv4XNeWtE5XcEL0uVih7Jo4Dkx1Q
DmGHBH1zDfgs2qXiLb6xpw/CKQPypZW1JssOTMIfQppNQ87K75Ya0p25Y3ePS2t2
GtvHxNjUV6kjOZjEn2yWEcBdpOVCUYBVFBNMB4YBHkNRDa/+S4uywAoaTWnCJLUi
cvTlHmMw6xSQQn1UfRQHk50DMCEJ7Cy1RxrZJrkXXRP3LqQL2ijJ6F4yMfh+Gyb4
O4XajoVj/+R4GwywKYrrS8PrSNtwxr5StlQO8zIQUSMiq26wM8mgELFlS/32Uclt
NaQ1xBRizkzpZct9DwIDAQABo2AwXjALBgNVHQ8EBAMCAQYwHQYDVR0OBBYEFKjX
uXY32CztkhImng4yJNUtaUYsMB8GA1UdIwQYMBaAFKjXuXY32CztkhImng4yJNUt
aUYsMA8GA1UdEwEB/wQFMAMBAf8wDQYJKoZIhvcNAQELBQADggEBAB8spzNn+4VU
tVxbdMaX+39Z50sc7uATmus16jmmHjhIHz+l/9GlJ5KqAMOx26mPZgfzG7oneL2b
VW+WgYUkTT3XEPFWnTp2RJwQao8/tYPXWEJDc0WVQHrpmnWOFKU/d3MqBgBm5y+6
jB81TU/RG2rVerPDWP+1MMcNNy0491CTL5XQZ7JfDJJ9CCmXSdtTl4uUQnSuv/Qx
Cea13BX2ZgJc7Au30vihLhub52De4P/4gonKsNHYdbWjg7OWKwNv/zitGDVDB9Y2
CMTyZKG3XEu5Ghl1LEnI3QmEKsqaCLv12BnVjbkSeZsMnevJPs1Ye6TjjJwdik5P
o/bKiIz+Fq8=
-----END CERTIFICATE-----`;

/**
 * Opens the hosted Postgres database the app runs against.
 * @param url - Postgres connection string.
 * @returns A driver backed by a connection pool.
 */
function openHostedDatabase(url: string): Driver {
  const ssl = url.includes('supabase') ? { ca: supabaseRootCa } : undefined;
  const pool = new Pool({ connectionString: url, max: 5, ssl });
  const execute = async (client: PoolClient | Pool, sql: string, args: SqlValue[]) => {
    const result = await client.query<Row>(numberOfPlaceholders(sql), parameters(args));
    return result.rows;
  };

  return {
    query: async (sql, args) => await execute(pool, sql, args),
    batch: async (statements) => {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        for (const statement of statements) {
          // Statements of one transaction must keep their order.
          // eslint-disable-next-line no-await-in-loop
          await execute(client, statement.sql, statement.args);
        }
        await client.query('COMMIT');
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    },
  };
}

/**
 * Opens an embedded Postgres engine for tests, which leaves nothing behind.
 * @returns A driver backed by an in-memory Postgres instance.
 */
async function openEmbeddedDatabase(): Promise<Driver> {
  const { PGlite } = await import('@electric-sql/pglite');
  const schema = await readFile('src/models/local.sql', 'utf-8');
  const database = new PGlite();
  await database.exec(schema);
  return {
    query: async (sql, args) => {
      const result = await database.query<Row>(numberOfPlaceholders(sql), parameters(args));
      return result.rows;
    },
    batch: async (statements) => {
      await database.transaction(async (transaction) => {
        for (const statement of statements) {
          // Statements of one transaction must keep their order.
          // eslint-disable-next-line no-await-in-loop
          await transaction.query(numberOfPlaceholders(statement.sql), parameters(statement.args));
        }
      });
    },
  };
}

async function openDatabase(): Promise<Driver> {
  const url = Env.DATABASE_URL;
  if (url !== 'memory:') {
    return openHostedDatabase(url);
  }
  return await openEmbeddedDatabase();
}

/**
 * Returns the shared database driver, opening it and applying the schema on first use.
 * @returns A ready database driver.
 */
async function db() {
  globalForDatabase.mscDatabase ??= openDatabase();
  return await globalForDatabase.mscDatabase;
}

/**
 * Runs a query and returns its rows.
 * @param sql - Statement to execute.
 * @param args - Positional values bound to the statement.
 * @returns The resulting rows.
 */
export async function query(sql: string, args: SqlValue[] = []) {
  const driver = await db();
  const rows = await driver.query(sql, args);
  return rows.map((row) => toAppRow(row));
}

/**
 * Runs a statement and discards its result.
 * @param sql - Statement to execute.
 * @param args - Positional values bound to the statement.
 */
export async function run(sql: string, args: SqlValue[] = []) {
  const driver = await db();
  await driver.query(sql, args);
}

/**
 * Runs statements as one transaction.
 * @param statements - Statements to apply atomically.
 */
export async function batch(statements: { sql: string; args?: SqlValue[] }[]) {
  const driver = await db();
  await driver.batch(
    statements.map((statement) => ({ sql: statement.sql, args: statement.args ?? [] })),
  );
}
