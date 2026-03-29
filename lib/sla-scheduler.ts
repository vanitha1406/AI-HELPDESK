import cron from 'node-cron';
import { processSLAs } from './sla-service';

export function startSLAService() {
  console.log('--- Initializing SLA Monitoring Protocol (Every 5 Minutes) ---');
  
  // 1. Run Background Job every 5 minutes
  cron.schedule('*/5 * * * *', async () => {
    console.log(`[SLAService] [${new Date().toISOString()}] Starting background SLA processing iteration...`);
    try {
      await processSLAs();
    } catch (e) {
      console.error(`[SLAService] Critical execution error: ${e instanceof Error ? e.message : 'Unknown'}`);
    }
  });

  // 2. Bonus: Nightly Cleanup Job (e.g., at 2 AM)
  cron.schedule('0 2 * * *', async () => {
    console.log(`[SLAService] [${new Date().toISOString()}] Initiating cron-based nightly compliance cleanup...`);
    // Cleanup logic: Clear old notifications or audit logs older than 30 days
  });
}

// Side-effect to ensure it only runs once in dev mode
if (process.env.NODE_ENV !== 'production') {
  if (!(global as any).slaSchedulerStarted) {
    startSLAService();
    (global as any).slaSchedulerStarted = true;
  }
} else {
  startSLAService();
}
