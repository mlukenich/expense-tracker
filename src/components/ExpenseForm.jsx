import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useDropzone } from "react-dropzone"
import { format } from "date-fns"
import { CalendarIcon, UploadCloud } from "lucide-react"
import { z } from "zod"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const formSchema = z.object({
    title: z.string().min(2, {
        message: "Title must be at least 2 characters.",
    }),
    amount: z.coerce.number().positive({
        message: "Amount must be a positive number.",
    }),
    date: z.date({
        required_error: "A date is required.",
    }),
    category: z.string({
        required_error: "Please select a category.",
    }),
    // receipt is handled separately or added to form data manually
})

export function ExpenseForm({ onSubmit, isSubmitting }) {
    const form = useForm({
        resolver: zodResolver(formSchema),
        defaultValues: {
            title: "",
            amount: "",
            category: "",
        },
    })

    // File state
    const [file, setFile] = useState(null)

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        accept: { 'image/*': [], 'application/pdf': [] },
        maxFiles: 1,
        onDrop: acceptedFiles => {
            setFile(acceptedFiles[0])
        }
    })

    const handleSubmit = (values) => {
        onSubmit({ ...values, receipt: file })
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
                <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Title</FormLabel>
                            <FormControl>
                                <Input placeholder="Lunch with client" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <div className="grid grid-cols-2 gap-4">
                    <FormField
                        control={form.control}
                        name="amount"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Amount ($)</FormLabel>
                                <FormControl>
                                    <Input type="number" step="0.01" placeholder="0.00" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="category"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Category</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select a category" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        <SelectItem value="travel">Travel</SelectItem>
                                        <SelectItem value="food">Food</SelectItem>
                                        <SelectItem value="supplies">Supplies</SelectItem>
                                        <SelectItem value="software">Software</SelectItem>
                                        <SelectItem value="other">Other</SelectItem>
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>

                <FormField
                    control={form.control}
                    name="date"
                    render={({ field }) => (
                        <FormItem className="flex flex-col">
                            <FormLabel>Date</FormLabel>
                            <Popover>
                                <PopoverTrigger asChild>
                                    <FormControl>
                                        <Button
                                            variant={"outline"}
                                            className={cn(
                                                "w-full pl-3 text-left font-normal",
                                                !field.value && "text-muted-foreground"
                                            )}
                                        >
                                            {field.value ? (
                                                format(field.value, "PPP")
                                            ) : (
                                                <span>Pick a date</span>
                                            )}
                                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                        </Button>
                                    </FormControl>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0" align="start">
                                    <Calendar
                                        mode="single"
                                        selected={field.value}
                                        onSelect={field.onChange}
                                        disabled={(date) =>
                                            date > new Date() || date < new Date("1900-01-01")
                                        }
                                        initialFocus
                                    />
                                </PopoverContent>
                            </Popover>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <div className="space-y-2">
                    <Label className="text-base font-medium">Receipt</Label>
                    <div
                        {...getRootProps()}
                        className={cn(
                            "border-2 border-dashed rounded-lg p-8 flex flex-col items-center justify-center cursor-pointer transition-all duration-200 group",
                            isDragActive ? "border-primary bg-primary/5 scale-[0.99]" : "border-slate-200 hover:border-primary/50 hover:bg-slate-50"
                        )}
                    >
                        <input {...getInputProps()} />
                        {file ? (
                            <div className="text-sm text-center">
                                <div className="bg-primary/10 p-3 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-3">
                                    <UploadCloud className="h-6 w-6 text-primary" />
                                </div>
                                <p className="font-medium text-slate-900">{file.name}</p>
                                <p className="text-muted-foreground">{(file.size / 1024).toFixed(2)} KB</p>
                            </div>
                        ) : (
                            <div className="text-center">
                                <div className="bg-slate-100 group-hover:bg-primary/10 p-3 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-3 transition-colors">
                                    <UploadCloud className="h-6 w-6 text-slate-400 group-hover:text-primary transition-colors" />
                                </div>
                                <p className="font-medium text-slate-900">Click to upload</p>
                                <p className="text-sm text-muted-foreground">or drag and drop receipt here</p>
                            </div>
                        )}
                    </div>
                </div>

                <Button type="submit" className="w-full h-11 text-base shadow-lg shadow-primary/20 transition-all hover:scale-[1.02]" disabled={isSubmitting}>
                    {isSubmitting ? "Submitting..." : "Submit Expense"}
                </Button>
            </form>
        </Form>
    )
}
