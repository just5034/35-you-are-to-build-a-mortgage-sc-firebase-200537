"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Calculator, Lightbulb, Loader2, Save, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { suggestAssistancePrograms } from "@/ai/flows/suggest-assistance-programs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "./ui/badge";


const formSchema = z.object({
  homePrice: z.coerce.number().min(1, "Home price must be positive."),
  downPayment: z.coerce.number().min(0, "Down payment cannot be negative."),
  interestRate: z.coerce.number().min(0, "Interest rate cannot be negative.").max(100, "Please enter a valid rate."),
  loanTerm: z.enum(["15", "30"], { required_error: "Please select a loan term." }),
}).refine(data => data.downPayment < data.homePrice, {
  message: "Down payment must be less than the home price.",
  path: ["downPayment"],
});

type Scenario = {
  id: string;
  scenarioName: string;
  homePrice: number;
  downPayment: number;
  interestRate: number;
  loanTerm: number;
  monthlyPayment: number;
};

export function MortgagePlanner() {
  const [monthlyPayment, setMonthlyPayment] = useState<number | null>(null);
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [isMounted, setIsMounted] = useState(false);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [scenarioName, setScenarioName] = useState("");
  const [aiSuggestions, setAiSuggestions] = useState<{ loading: boolean; programs: string[] }>({ loading: false, programs: [] });
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      homePrice: 500000,
      downPayment: 100000,
      interestRate: 6.5,
      loanTerm: "30",
    },
  });

  useEffect(() => {
    setIsMounted(true);
    try {
      const savedScenarios = localStorage.getItem('mortgageScenarios');
      if (savedScenarios) {
        setScenarios(JSON.parse(savedScenarios));
      }
    } catch (error) {
      console.error("Failed to load scenarios from local storage", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not load saved scenarios from your browser.",
      });
    }
  }, [toast]);

  const updateAndPersistScenarios = (newScenarios: Scenario[]) => {
    setScenarios(newScenarios);
    if (typeof window !== 'undefined') {
        try {
            localStorage.setItem('mortgageScenarios', JSON.stringify(newScenarios));
        } catch (error) {
            console.error("Failed to save scenarios to local storage", error);
            toast({
                variant: "destructive",
                title: "Error",
                description: "Could not save scenarios to your browser's storage.",
            });
        }
    }
  };

  const handleCalculate = async (values: z.infer<typeof formSchema>) => {
    const { homePrice, downPayment, interestRate, loanTerm } = values;
    const principal = homePrice - downPayment;
    const monthlyInterestRate = interestRate / 100 / 12;
    const numberOfPayments = Number(loanTerm) * 12;

    if (principal <= 0) {
      setMonthlyPayment(0);
    } else if (monthlyInterestRate === 0) {
        setMonthlyPayment(principal / numberOfPayments);
    } else {
        const payment = principal * (monthlyInterestRate * Math.pow(1 + monthlyInterestRate, numberOfPayments)) / (Math.pow(1 + monthlyInterestRate, numberOfPayments) - 1);
        setMonthlyPayment(payment);
    }

    setAiSuggestions({ loading: true, programs: [] });
    try {
      const result = await suggestAssistancePrograms({
        homePrice,
        downPayment,
        interestRate,
        loanTerm: Number(loanTerm),
      });
      setAiSuggestions({ loading: false, programs: result.eligiblePrograms });
    } catch (error) {
      console.error("AI suggestion failed:", error);
      setAiSuggestions({ loading: false, programs: [] });
      toast({
        variant: "destructive",
        title: "AI Suggestion Error",
        description: "Could not fetch assistance program suggestions.",
      });
    }
  };

  const handleSaveScenario = () => {
    if (monthlyPayment === null || !scenarioName.trim()) return;

    const newScenario: Scenario = {
      id: crypto.randomUUID(),
      scenarioName: scenarioName.trim(),
      ...form.getValues(),
      loanTerm: Number(form.getValues().loanTerm),
      monthlyPayment,
    };
    updateAndPersistScenarios([...scenarios, newScenario]);
    setScenarioName("");
    setSaveDialogOpen(false);
  };

  const handleDeleteScenario = (id: string) => {
    const newScenarios = scenarios.filter(s => s.id !== id);
    updateAndPersistScenarios(newScenarios);
  };
  
  const formatCurrency = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);

  if (!isMounted) {
    return null; // or a loading spinner
  }

  return (
    <div className="grid gap-8 lg:grid-cols-5">
      <div className="lg:col-span-2 flex flex-col gap-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="h-6 w-6" />
              Mortgage Calculator
            </CardTitle>
            <CardDescription>Enter your loan details to estimate your monthly payment.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleCalculate)} className="space-y-4">
                <FormField control={form.control} name="homePrice" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Home Price</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 500000" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="downPayment" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Down Payment</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 100000" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="interestRate" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Interest Rate (%)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" placeholder="e.g., 6.5" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="loanTerm" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Loan Term</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a loan term" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="15">15 Years</SelectItem>
                        <SelectItem value="30">30 Years</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Calculate
                </Button>
              </form>
            </Form>
          </CardContent>
          {monthlyPayment !== null && (
            <CardFooter className="flex-col items-start gap-4">
              <div className="text-center w-full">
                <p className="text-muted-foreground">Estimated Monthly Payment</p>
                <p className="text-4xl font-bold text-primary">{formatCurrency(monthlyPayment)}</p>
              </div>
               <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="w-full">
                    <Save className="mr-2 h-4 w-4" />
                    Save Scenario
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Save Scenario</DialogTitle>
                    <DialogDescription>Give your scenario a name to save it for comparison.</DialogDescription>
                  </DialogHeader>
                  <Input 
                    placeholder="e.g., Bank A - 30 Year Fixed" 
                    value={scenarioName} 
                    onChange={(e) => setScenarioName(e.target.value)} 
                    onKeyDown={(e) => e.key === 'Enter' && handleSaveScenario()}
                  />
                  <DialogFooter>
                    <Button onClick={handleSaveScenario} disabled={!scenarioName.trim()}>Save</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardFooter>
          )}
        </Card>
        
        {(aiSuggestions.loading || aiSuggestions.programs.length > 0) && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-6 w-6 text-yellow-400" />
                Assistance Programs
              </CardTitle>
            </CardHeader>
            <CardContent>
              {aiSuggestions.loading ? (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Searching for relevant programs...
                </div>
              ) : (
                <Alert>
                  <AlertTitle>Potential Eligibility</AlertTitle>
                  <AlertDescription>
                    Based on your scenario, you might be eligible for the following programs:
                    <ul className="list-disc pl-5 mt-2">
                      {aiSuggestions.programs.map((program, i) => <li key={i}>{program}</li>)}
                    </ul>
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      <div className="lg:col-span-3">
        <Card>
          <CardHeader>
            <CardTitle>Saved Scenarios</CardTitle>
            <CardDescription>Compare your saved mortgage scenarios side-by-side.</CardDescription>
          </CardHeader>
          <CardContent>
            {scenarios.length > 0 ? (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead className="text-right">Payment</TableHead>
                      <TableHead className="hidden sm:table-cell text-right">Rate</TableHead>
                      <TableHead className="hidden sm:table-cell text-right">Term</TableHead>
                      <TableHead className="hidden md:table-cell text-right">Home Price</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {scenarios.map(scenario => (
                      <TableRow key={scenario.id}>
                        <TableCell className="font-medium">{scenario.scenarioName}</TableCell>
                        <TableCell className="text-right font-bold text-primary">{formatCurrency(scenario.monthlyPayment)}</TableCell>
                        <TableCell className="hidden sm:table-cell text-right">{scenario.interestRate.toFixed(2)}%</TableCell>
                        <TableCell className="hidden sm:table-cell text-right">{scenario.loanTerm} yrs</TableCell>
                        <TableCell className="hidden md:table-cell text-right">{formatCurrency(scenario.homePrice)}</TableCell>
                        <TableCell className="text-right">
                           <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon" aria-label="Delete scenario">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This will permanently delete the "{scenario.scenarioName}" scenario. This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDeleteScenario(scenario.id)}>Delete</AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="text-center text-muted-foreground border-2 border-dashed border-border rounded-lg p-8">
                <p>You haven't saved any scenarios yet.</p>
                <p className="text-sm">Use the calculator to create and save your first one!</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
