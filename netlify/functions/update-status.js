import { createClient } from "@supabase/supabase-js"

const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY)

export const handler = async (event, context) => {
    const { user } = context.clientContext || {}

    if (!user || !user.app_metadata?.roles?.includes('admin')) {
        return { statusCode: 403, body: "Forbidden" }
    }

    if (event.httpMethod !== "POST") {
        return { statusCode: 405, body: "Method Not Allowed" }
    }

    try {
        const { id, status } = JSON.parse(event.body)

        const { data, error } = await supabase
            .from('expenses')
            .update({ status })
            .eq('id', id)
            .select()

        if (error) throw error

        return {
            statusCode: 200,
            body: JSON.stringify(data)
        }
    } catch (error) {
        return { statusCode: 500, body: JSON.stringify({ error: error.message }) }
    }
}
