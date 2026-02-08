import { Resend } from 'resend';
import { prisma } from '../src/db/client';

const resend = new Resend(process.env.RESEND_API_KEY);

async function main() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const challenge = await prisma.dailyChallenge.findFirst({
    where: { publishDate: today, status: 'PUBLISHED' },
  });

  if (!challenge) {
    console.log('No published challenge for today');
    return;
  }

  const subscribers = await prisma.userProfile.findMany({
    where: { emailOptIn: true },
    select: { email: true, displayName: true, currentStreak: true },
  });

  console.log(`Sending daily emails to ${subscribers.length} subscribers...`);

  let sent = 0;
  let failed = 0;

  for (const user of subscribers) {
    try {
      await resend.emails.send({
        from: 'Sharp Mind <daily@sharpmind.com>',
        to: user.email,
        subject: `${challenge.title} - ${challenge.subtitle}`,
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
          </head>
          <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f0f9ff;">
            <div style="background: white; border-radius: 16px; padding: 32px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
              <div style="text-align: center; margin-bottom: 24px;">
                <h1 style="color: #0369a1; margin: 0; font-size: 28px;">Sharp Mind</h1>
              </div>
              
              <h2 style="color: #0c4a6e; margin: 0 0 8px 0;">${challenge.title}</h2>
              <p style="color: #64748b; margin: 0 0 24px 0; font-size: 18px;">${challenge.subtitle}</p>
              
              ${user.currentStreak > 0 ? `
                <div style="background: linear-gradient(135deg, #fef3c7, #fed7aa); padding: 16px; border-radius: 12px; margin-bottom: 24px;">
                  <p style="margin: 0; color: #92400e; font-size: 16px;">
                    <strong>You're on a ${user.currentStreak}-day streak!</strong> Keep it going!
                  </p>
                </div>
              ` : ''}
              
              <div style="text-align: center;">
                <a href="https://sharpmind.com" 
                   style="display: inline-block; background: linear-gradient(135deg, #0ea5e9, #0284c7); color: white; 
                          padding: 16px 32px; border-radius: 12px; text-decoration: none;
                          font-size: 18px; font-weight: bold;">
                  Start Today's Challenge
                </a>
              </div>
              
              <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 32px 0;">
              
              <p style="color: #94a3b8; font-size: 14px; text-align: center; margin: 0;">
                You're receiving this because you subscribed to daily challenges.<br>
                <a href="https://sharpmind.com/unsubscribe?email=${encodeURIComponent(user.email)}" style="color: #94a3b8;">Unsubscribe</a>
              </p>
            </div>
          </body>
          </html>
        `,
      });
      
      sent++;
      
      // Rate limit: 10 emails per second
      await new Promise((r) => setTimeout(r, 100));
    } catch (error) {
      console.error(`Failed to send to ${user.email}:`, error);
      failed++;
    }
  }

  console.log(`✓ Sent ${sent} emails (${failed} failed)`);
}

main()
  .catch((error) => {
    console.error('Error:', error);
    process.exit(1);
  })
  .finally(() => {
    prisma.$disconnect();
  });
