    import 'dotenv/config';
import { sendEmail } from '../utils/email.js';

const test = async () => {
  try {
    await sendEmail({
      to: 'erguddurajtechsunset@gmail.com',
      subject: 'VEXONIX Email Test',
      html: '<h1 style="color:#00e5b5;">Email working! ✅</h1><p>Ye test email hai VEXONIX se.</p>',
    });
    console.log('✅ Email sent successfully');
    process.exit(0);
  } catch (err) {
    console.error('❌ Email failed:', err.message);
    process.exit(1);
  }
};

test();