import request from 'supertest';
import express from 'express';
import plansRouter from '../../src/coordinator/plans';

const app = express();
app.use(express.json());
app.use(plansRouter);

describe('POST /plans/:planId/execute', () => {
  it('returns 202 and job id for valid request', async () => {
    const res = await request(app)
      .post('/plans/test-plan-1/execute')
      .send({ targetMode: 'dry-run' });

    expect(res.status).toBe(202);
    expect(res.body).toHaveProperty('jobId');
    expect(res.body.planId).toBe('test-plan-1');
    expect(res.body.targetMode).toBe('dry-run');
  });

  it('returns 400 for invalid body', async () => {
    const res = await request(app)
      .post('/plans/test-plan-2/execute')
      .send({ targetMode: 'invalid-mode' });

    expect(res.status).toBe(400);
  });
});
