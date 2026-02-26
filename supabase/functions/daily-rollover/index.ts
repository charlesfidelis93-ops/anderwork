import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

serve(async (req) => {
    const supabase = createClient(
        Deno.env.get('SUPABASE_URL') ?? '',
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // 1. Get all premium users
    const { data: premiumUsers } = await supabase
        .from('users')
        .select('id')
        .eq('subscription_status', 'active')

    if (!premiumUsers) return new Response('No premium users found')

    const results = []

    for (const user of premiumUsers) {
        // 2. Find incomplete tasks from yesterday or older
        const today = new Date()
        today.setHours(0, 0, 0, 0)

        const { data: incompleteTasks } = await supabase
            .from('tasks')
            .select('*')
            .eq('user_id', user.id)
            .eq('is_completed', false)
            .lt('scheduled_time', today.toISOString())

        if (incompleteTasks && incompleteTasks.length > 0) {
            // 3. Move them to today at their original time
            for (const task of incompleteTasks) {
                const oldTime = new Date(task.scheduled_time)
                const newTime = new Date()
                newTime.setHours(oldTime.getHours(), oldTime.getMinutes(), 0, 0)

                await supabase
                    .from('tasks')
                    .update({
                        scheduled_time: newTime.toISOString(),
                        reminder_sent: false
                    })
                    .eq('id', task.id)
            }
            results.push({ user_id: user.id, tasks_rolled: incompleteTasks.length })
        }
    }

    return new Response(JSON.stringify({ success: true, results }), {
        headers: { 'Content-Type': 'application/json' },
    })
})
