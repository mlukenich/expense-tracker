import { createClient } from "@supabase/supabase-js"

const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY)

export const handler = async (event, context) => {
    const { user } = context.clientContext || {}

    if (!user) {
        return { statusCode: 401, body: "Unauthorized" }
    }

    if (event.httpMethod !== "POST") {
        return { statusCode: 405, body: "Method Not Allowed" }
    }

    try {
        const data = JSON.parse(event.body)
        const { title, amount, date, category } = data

        const { data: result, error } = await supabase.from('expenses').insert({
            title,
            amount,
            date,
            category,
            status: 'pending',
            user_id: user.sub,
            user_email: user.email
        }).select()

        if (error) throw error

        return {
            statusCode: 200,
            body: JSON.stringify(result)
        }
    } catch (error) {
        return { statusCode: 500, body: JSON.stringify({ error: error.message }) }
    }
}
