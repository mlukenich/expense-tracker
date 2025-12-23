import { useState, useEffect } from "react"
import Layout from "@/components/Layout"
import { ExpenseTable } from "@/components/ExpenseTable"
import netlifyIdentity from "netlify-identity-widget"

const MOCK_ALL_EXPENSES = [
    { id: 1, title: "Client Lunch", amount: 45.50, date: new Date().toISOString(), category: "food", status: "pending", user: "user@example.com" },
    { id: 2, title: "Uber to Airport", amount: 25.00, date: new Date(Date.now() - 86400000).toISOString(), category: "travel", status: "approved", user: "user@example.com" },
    { id: 3, title: "Office Supplies", amount: 120.00, date: new Date(Date.now() - 172800000).toISOString(), category: "supplies", status: "rejected", user: "admin@example.com" },
]

export default function Admin() {
    const [expenses, setExpenses] = useState([])
    const [loading, setLoading] = useState(false)

    const fetchExpenses = async () => {
        const user = netlifyIdentity.currentUser()

        try {
            if (!user) {
                console.log("No user found (Admin), using mock data.")
                setExpenses(MOCK_ALL_EXPENSES)
                return
            }

            const response = await fetch('/.netlify/functions/get-expenses', {
                headers: {
                    Authorization: `Bearer ${user.token.access_token}`
                }
            })

            if (!response.ok) throw new Error("API Error")

            const data = await response.json()
            if (Array.isArray(data)) {
                setExpenses(data)
            }
        } catch (error) {
            console.error("Failed to fetch expenses, falling back to mock data", error)
            setExpenses(MOCK_ALL_EXPENSES)
        }
    }

    useEffect(() => {
        fetchExpenses()
    }, [])

    const handleStatusUpdate = async (id, status) => {
        const user = netlifyIdentity.currentUser()

        try {
            if (user) {
                await fetch('/.netlify/functions/update-status', {
                    method: 'POST',
                    body: JSON.stringify({ id, status }),
                    headers: {
                        Authorization: `Bearer ${user.token.access_token}`
                    }
                })
                await fetchExpenses()
            } else {
                // Mock update
                setExpenses(expenses.map(e => e.id === id ? { ...e, status } : e))
            }
        } catch (error) {
            console.error("Failed to update status", error)
            // Mock update anyway for demo
            setExpenses(expenses.map(e => e.id === id ? { ...e, status } : e))
            alert("Status updated (Demo Mode)")
        }
    }

    return (
        <Layout>
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-3xl font-bold tracking-tight">Admin Dashboard</h2>
            </div>

            <div className="rounded-xl border bg-white shadow-sm overflow-hidden p-6">
                <p className="text-muted-foreground mb-6">Review and manage all expense submissions.</p>
                <ExpenseTable expenses={expenses} isAdmin={true} onStatusUpdate={handleStatusUpdate} />
            </div>
        </Layout>
    )
}
