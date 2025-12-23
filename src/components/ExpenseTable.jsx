import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button" // Added import for Button
import { format } from "date-fns"

export function ExpenseTable({ expenses, isAdmin = false, onStatusUpdate }) {
    return (
        <div className="rounded-xl border bg-white shadow-sm overflow-hidden">
            <Table>
                <TableHeader>
                    <TableRow className="bg-slate-50/50 hover:bg-slate-50/50">
                        <TableHead className="w-[150px] font-semibold">Date</TableHead>
                        <TableHead className="font-semibold">Title</TableHead>
                        <TableHead className="font-semibold">Category</TableHead>
                        <TableHead className="font-semibold text-right">Amount</TableHead>
                        <TableHead className="w-[120px] font-semibold">Status</TableHead>
                        {isAdmin && <TableHead className="text-right">Actions</TableHead>}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {expenses.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={isAdmin ? 6 : 5} className="h-32 text-center text-muted-foreground bg-slate-50/20">
                                No expenses found.
                            </TableCell>
                        </TableRow>
                    ) : (
                        expenses.map((expense) => (
                            <TableRow key={expense.id} className="group transition-colors hover:bg-slate-50/50">
                                <TableCell className="font-medium text-slate-700">{format(new Date(expense.date), "MMM d, yyyy")}</TableCell>
                                <TableCell className="font-medium text-slate-900">{expense.title}</TableCell>
                                <TableCell>
                                    <Badge variant="outline" className="font-normal text-slate-600 bg-slate-100/50 border-slate-200">
                                        {expense.category}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-right font-bold text-slate-900">${Number(expense.amount).toFixed(2)}</TableCell>
                                <TableCell>
                                    <Badge
                                        className={
                                            expense.status === 'approved' ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100 border' :
                                                expense.status === 'rejected' ? 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100 border' :
                                                    'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100 border'
                                        }
                                    >
                                        {expense.status.charAt(0).toUpperCase() + expense.status.slice(1)}
                                    </Badge>
                                </TableCell>
                                {isAdmin && (
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Button size="sm" className="h-8 bg-emerald-600 hover:bg-emerald-700 text-white border-0 shadow-sm" onClick={() => onStatusUpdate(expense.id, 'approved')}>Approve</Button>
                                            <Button size="sm" variant="ghost" className="h-8 text-slate-500 hover:text-red-700 hover:bg-red-50" onClick={() => onStatusUpdate(expense.id, 'rejected')}>Reject</Button>
                                        </div>
                                    </TableCell>
                                )}
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </div>
    )
}

