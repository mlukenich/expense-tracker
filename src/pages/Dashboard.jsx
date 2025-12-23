import { useState, useEffect } from "react"
import Layout from "@/components/Layout"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import netlifyIdentity from "netlify-identity-widget"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { ExpenseTable } from "@/components/ExpenseTable"
import { ExpenseForm } from "@/components/ExpenseForm"

const MOCK_EXPENSES = [
    { id: 1, title: "Client Lunch", amount: 45.50, date: new Date().toISOString(), category: "food", status: "pending" },
    { id: 2, title: "Uber to Airport", amount: 25.00, date: new Date(Date.now() - 86400000).toISOString(), category: "travel", status: "approved" },
]

export default function Dashboard() {
    const [expenses, setExpenses] = useState([])
    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(false)

    const fetchExpenses = async () => {
        const user = netlifyIdentity.currentUser()

        try {
            if (!user) {
                // Determine if we are in a dev environment or if auth is missing
                console.log("No user found, using mock data for demo.")
                setExpenses(MOCK_EXPENSES)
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
            setExpenses(MOCK_EXPENSES)
        }
    }

    useEffect(() => {
        fetchExpenses()
        // Listen for login to re-fetch
        netlifyIdentity.on("login", fetchExpenses)
        return () => netlifyIdentity.off("login", fetchExpenses)
    }, [])

    const handleAddExpense = async (data) => {
        setLoading(true)
        const user = netlifyIdentity.currentUser()


        try {
            const payload = {
                ...data,
                date: data.date.toISOString(),
                amount: Number(data.amount)
            }

            if (user) {
                await fetch('/.netlify/functions/create-expense', {
                    method: 'POST',
                    body: JSON.stringify(payload),
                    headers: {
                        Authorization: `Bearer ${user.token.access_token}`
                    }
                })
                await fetchExpenses()
            } else {
                // Mock submission
                console.log("Mock submitting:", payload)
                const newExpense = {
                    id: Math.random(),
                    ...payload,
                    status: 'pending'
                }
                setExpenses([newExpense, ...expenses])
            }

            setOpen(false)
        } catch (error) {
            console.error("Error creating expense", error)
            // Even on error, for demo purposes, show it
            const newExpense = {
                id: Math.random(),
                ...data, // use raw data for mock
                date: data.date.toISOString(),
                amount: Number(data.amount),
                status: 'pending'
            }
            setExpenses([newExpense, ...expenses])
            setOpen(false)
            alert("Expense submitted (Demo Mode)")
        } finally {
            setLoading(false)
        }
    }

    const totalAmount = expenses.reduce((sum, exp) => sum + exp.amount, 0)

    return (
        <Layout>
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-slate-800">Dashboard</h2>
                    <p className="text-muted-foreground mt-1">Overview of your recent expenses.</p>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-10">
                <Card className="card-md3 border-none bg-primary text-primary-foreground shadow-lg shadow-primary/20">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-primary-foreground/90">Total Expenses</CardTitle>
                        <span className="text-xl font-bold opacity-80">$</span>
                    </CardHeader>
                    <CardContent>
                        <div className="text-4xl font-bold tracking-tight">${totalAmount.toFixed(2)}</div>
                        <p className="text-xs text-primary-foreground/80 mt-1">+20.1% from last month</p>
                    </CardContent>
                </Card>
                {/* Placeholder cards for visual balance */}
                <Card className="card-md3 border-none bg-secondary/50">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Budget</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-slate-700">$2,000.00</div>
                        <div className="h-1 w-full bg-slate-200 rounded-full mt-2">
                            <div className="h-1 bg-primary rounded-full w-[45%]"></div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <h3 className="text-xl font-semibold tracking-tight text-slate-800">Recent Activity</h3>
                </div>
                <div className="rounded-[16px] border bg-white/50 backdrop-blur-sm shadow-sm overflow-hidden">
                    <ExpenseTable expenses={expenses} />
                </div>
            </div>

            {/* Floating Action Button (FAB) */}
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                    <button className="fab">
                        <Plus className="h-6 w-6" />
                        <span className="sr-only">Add Expense</span>
                    </button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[500px] rounded-[28px] p-8">
                    <DialogHeader>
                        <DialogTitle className="text-2xl font-normal">New expense</DialogTitle>
                        <DialogDescription>
                            Add a receipt and fill in the details.
                        </DialogDescription>
                    </DialogHeader>
                    <ExpenseForm onSubmit={handleAddExpense} isSubmitting={loading} />
                </DialogContent>
            </Dialog>
        </Layout>
    )
}
