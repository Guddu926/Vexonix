import cron from 'node-cron';
import { runDailyPayout } from '../services/payout.service.js';
import logger from '../config/logger.js';

// Schedule: Daily at 12:00 AM IST (Asia/Kolkata)
// Cron format: minute hour day month weekday
// '0 0 * * *' = 12:00 AM daily
const schedule = '0 0 * * *';
const timezone = 'Asia/Kolkata';

export const startDailyPayoutJob = () => {
  cron.schedule(
    schedule,
    async () => {
      logger.info('⏰ Daily payout cron started');
      try {
        const result = await runDailyPayout('cron');
        logger.info(`✅ Daily payout completed: ${JSON.stringify(result)}`);
      } catch (err) {
        logger.error(`❌ Daily payout failed: ${err.message}`);
      }
    },
    { timezone }
  );

  logger.info(`📅 Daily payout cron scheduled (${schedule}, ${timezone})`);
};