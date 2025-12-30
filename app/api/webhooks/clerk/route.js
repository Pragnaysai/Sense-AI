import { Webhooks } from '@clerk/nextjs';
import { db } from '@/lib/prisma';

export async function POST(req) {
  // Verify the webhook
  const evt = await Webhooks.verifyWebhook(req);

  // Handle the webhook
  const eventType = evt.type;

  if (eventType === 'user.created') {
    const { id, email_addresses, first_name, last_name, image_url } = evt.data;

    // Construct the user's name
    const name = `${first_name || ''} ${last_name || ''}`.trim();

    // Get the primary email
    const email = email_addresses[0]?.email_address;

    try {
      // Check if user already exists
      const existingUser = await db.user.findUnique({
        where: { clerkUserId: id },
      });

      if (!existingUser) {
        // Create the user in the database
        await db.user.create({
          data: {
            clerkUserId: id,
            name: name || null,
            email,
            imageUrl: image_url,
          },
        });

        console.log('User created successfully');
      }
    } catch (error) {
      console.error('Error creating user:', error);
      return new Response('Error creating user', { status: 500 });
    }
  }

  return new Response('', { status: 200 });
}