import { NextResponse } from 'next/server'
import crypto from 'crypto'
import { supabase } from '@/lib/supabase'

const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY!
const WEBHOOK_SECRET = process.env.PAYSTACK_WEBHOOK_SECRET!

export async function POST(req: Request) {
    const rawBody = await req.text()
    const hash = crypto
        .createHmac('sha512', PAYSTACK_SECRET_KEY)
        .update(rawBody)
        .digest('hex')

    const signature = req.headers.get('x-paystack-signature')

    if (hash !== signature) {
        return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
    }

    const body = JSON.parse(rawBody)
    const { event, data } = body

    // We need to associate the event with our user
    // Paystack metadata usually contains this
    const userId = data.metadata?.user_id

    if (!userId) {
        return NextResponse.json({ error: 'User ID missing in metadata' }, { status: 400 })
    }

    switch (event) {
        case 'subscription.create':
        case 'invoice.create': // Renewal
        case 'charge.success':
            const expiryDate = new Date()
            expiryDate.setDate(expiryDate.getDate() + 30) // Add 30 days

            // Get the plan from metadata, fallback to 'premium' (was 'active')
            const plan = data.metadata?.plan || 'premium'

            await supabase
                .from('users')
                .update({
                    subscription_status: plan,
                    subscription_expiry: expiryDate.toISOString(),
                })
                .eq('id', userId)
            break

        case 'subscription.disable':
        case 'invoice.payment_failed':
            await supabase
                .from('users')
                .update({ subscription_status: 'inactive' })
                .eq('id', userId)
            break
    }

    return NextResponse.json({ status: 'success' })
}
