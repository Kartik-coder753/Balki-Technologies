import { describe, it } from 'node:test';
import assert from 'node:assert';
import { getApiApp } from '../src/server/createApiApp';
import express from 'express';
import http from 'http';

function makeTestServer() {
  const app = getApiApp();
  const server = http.createServer(app);
  return { app, server };
}

describe('Secure Order Tracking Test Facility Test Suite (Phase 7 / Requirement 6)', () => {
  it('T1: Blocks test order creation in production unless staging mode is explicitly enabled', async () => {
    const originalEnv = process.env.NODE_ENV;
    const originalStaging = process.env.ENABLE_STAGING_TEST_MODE;

    process.env.NODE_ENV = 'production';
    delete process.env.ENABLE_STAGING_TEST_MODE;

    const app = getApiApp();
    const server = http.createServer(app);
    await new Promise<void>(resolve => server.listen(0, resolve));
    const address = server.address() as any;
    const port = address.port;

    try {
      const res = await fetch(`http://localhost:${port}/api/orders/test-create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer balki-super-admin-token'
        },
        body: JSON.stringify({ customerName: 'Test Buyer', customerEmail: 'test@balkitechnologies.com' })
      });
      const data = await res.json() as any;
      assert.strictEqual(res.status, 403);
      assert.strictEqual(data.success, false);
      assert.strictEqual(data.code, 'TEST_MODE_DISABLED');
    } finally {
      process.env.NODE_ENV = originalEnv;
      process.env.ENABLE_STAGING_TEST_MODE = originalStaging;
      await new Promise<void>(resolve => server.close(() => resolve()));
    }
  });

  it('T2: Allows test order creation in dev/staging with valid admin/auth token and marks isTestOrder: true', async () => {
    const originalEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'development';
    process.env.ENABLE_STAGING_TEST_MODE = 'true';

    const app = getApiApp();
    const server = http.createServer(app);
    await new Promise<void>(resolve => server.listen(0, resolve));
    const address = server.address() as any;
    const port = address.port;

    try {
      const res = await fetch(`http://localhost:${port}/api/orders/test-create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer balki-super-admin-token'
        },
        body: JSON.stringify({ customerName: 'Staging Test User', customerEmail: 'staging@balkitechnologies.com' })
      });
      const data = await res.json() as any;
      assert.strictEqual(res.status, 201);
      assert.strictEqual(data.success, true);
      assert.ok(data.data.order);
      assert.strictEqual(data.data.order.isTestOrder, true);
      assert.strictEqual(data.data.order.paymentStatus, 'Test Pending');
      assert.strictEqual(data.data.order.paymentVerified, false);
    } finally {
      process.env.NODE_ENV = originalEnv;
      await new Promise<void>(resolve => server.close(() => resolve()));
    }
  });

  it('T3: Rejects unauthorized access without auth token or admin header', async () => {
    const originalEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'development';
    process.env.ENABLE_STAGING_TEST_MODE = 'true';

    const app = getApiApp();
    const server = http.createServer(app);
    await new Promise<void>(resolve => server.listen(0, resolve));
    const address = server.address() as any;
    const port = address.port;

    try {
      const res = await fetch(`http://localhost:${port}/api/orders/test-create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ customerName: 'No Auth User', customerEmail: 'noauth@balkitechnologies.com' })
      });
      const data = await res.json() as any;
      assert.strictEqual(res.status, 401);
      assert.strictEqual(data.success, false);
      assert.strictEqual(data.code, 'UNAUTHORIZED');
    } finally {
      process.env.NODE_ENV = originalEnv;
      await new Promise<void>(resolve => server.close(() => resolve()));
    }
  });

  it('T4: Enforces admin-only status updates and prevents payment status or verification tampering', async () => {
    const originalEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'development';
    process.env.ENABLE_STAGING_TEST_MODE = 'true';

    const app = getApiApp();
    const server = http.createServer(app);
    await new Promise<void>(resolve => server.listen(0, resolve));
    const address = server.address() as any;
    const port = address.port;

    try {
      // Create test order
      const createRes = await fetch(`http://localhost:${port}/api/orders/test-create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer balki-super-admin-token'
        },
        body: JSON.stringify({ customerName: 'Lifecycle Test User', customerEmail: 'lifecycle@balkitechnologies.com' })
      });
      const createData = await createRes.json() as any;
      const orderId = createData.data.order.id;

      // Attempt status update without admin auth -> should fail
      const unauthStatusRes = await fetch(`http://localhost:${port}/api/admin/orders/${orderId}/status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: 'qc_assembly', paymentStatus: 'Paid', paymentVerified: true })
      });
      assert.strictEqual(unauthStatusRes.status, 403);

      // Perform valid admin status update
      const adminStatusRes = await fetch(`http://localhost:${port}/api/admin/orders/${orderId}/status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-key': 'balki-super-admin-key-2026',
          'x-admin-email': 'kartikks1205@gmail.com'
        },
        body: JSON.stringify({ status: 'qc_assembly', trackingNumber: 'AWB-TEST-999' })
      });
      const adminStatusData = await adminStatusRes.json() as any;
      assert.strictEqual(adminStatusRes.status, 200);
      assert.strictEqual(adminStatusData.success, true);
      assert.strictEqual(adminStatusData.order.orderStatus, 'qc_assembly');
      // Payment status remains test/unpaid, never set to Paid
      assert.notStrictEqual(adminStatusData.order.paymentStatus, 'Paid');

      // Test cleanup delete endpoint
      const deleteRes = await fetch(`http://localhost:${port}/api/orders/test-delete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-key': 'balki-super-admin-key-2026',
          'x-admin-email': 'kartikks1205@gmail.com'
        },
        body: JSON.stringify({ orderId })
      });
      const deleteData = await deleteRes.json() as any;
      assert.strictEqual(deleteRes.status, 200);
      assert.strictEqual(deleteData.success, true);
    } finally {
      process.env.NODE_ENV = originalEnv;
      await new Promise<void>(resolve => server.close(() => resolve()));
    }
  });
});
