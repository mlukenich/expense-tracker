import { createClient } from "@supabase/supabase-js"

const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY)

export const handler = async (event, context) => {
    const { user } = context.clientContext || {}
    if (!user) {
        return { statusCode: 401, body: "Unauthorized" }
    }

    try {
        const isAdmin = user.app_metadata?.roles?.includes('admin')

        let query = supabase.from('expenses').select('*')

        if (!isAdmin) {
            query = query.eq('user_id', user.sub)
        }

        query = query.order('date', { ascending: false })

        const { data, error } = await query

        if (error) throw error

        return {
            statusCode: 200,
            body: JSON.stringify(data)
        }
    } catch (error) {
        return { statusCode: 500, body: JSON.stringify({ error: error.message }) }
    }
}
