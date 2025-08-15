"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Sparkles, Loader2, Lightbulb, AlertCircle } from "lucide-react"

interface ProcessInputProps {
  onGenerate: (description: string) => void
  isGenerating: boolean
}

export function ProcessInput({ onGenerate, isGenerating }: ProcessInputProps) {
  const [description, setDescription] = useState("")
  const hasGeminiApiKey = typeof process.env.GEMINI_API_KEY === "string" && process.env.GEMINI_API_KEY.length > 0

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (description.trim() && !isGenerating) {
      onGenerate(description.trim())
    }
  }

  const examplePrompts = [
    "Customer places an order, payment is processed, inventory is checked, and the order is shipped",
    "Employee submits expense report, manager reviews and approves, finance processes payment",
    "Customer support ticket is created, assigned to agent, resolved, and closed with feedback",
    "User registers account, email verification is sent, user confirms email, account is activated",
    "The customers can ask for legal advice whenever they need it. The lawyer provides the requested advice and send results to customer and puts the billable hours on the customer’s time sheet. When the month is over, the lawyer’s accountant determines the billable hours based on the time sheet and creates the invoice and send to customer. Use lines for customer, lawyer and accountant. use a data repository for customers billable hours.",
  ]

  const characterCount = description.length
  const isValid = description.trim().length >= 10

  return (
    <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-slate-800">
          <Sparkles className="h-5 w-5 text-blue-600" />
          Describe Your Process
        </CardTitle>
        <CardDescription>Explain your business process in plain English. Be as detailed as you'd like.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {hasGeminiApiKey && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-amber-600" />
              <p className="text-xs text-amber-800 font-medium">API Status</p>
            </div>
            <p className="text-xs text-amber-700 mt-1">
              Currently using mock generation. To enable AI-powered diagrams, ensure the Gemini API is properly
              configured in your Google Cloud Console.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Example: A customer places an order online. The system checks inventory, processes payment, and if successful, creates a shipping label and sends confirmation email..."
              className="min-h-32 resize-none border-slate-200 focus:border-blue-400 focus:ring-blue-400"
              disabled={isGenerating}
            />
            <div className="flex justify-between items-center text-xs text-slate-500">
              <span>{isValid ? "✓ Ready to generate" : "Minimum 10 characters required"}</span>
              <span>{characterCount} characters</span>
            </div>
          </div>

          <Button
            type="submit"
            disabled={!isValid || isGenerating}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium disabled:opacity-50"
          >
            {isGenerating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating Diagram...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                Generate BPMN Diagram
              </>
            )}
          </Button>
        </form>

        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-amber-500" />
            <p className="text-sm font-medium text-slate-700">Try these examples:</p>
          </div>
          <div className="space-y-2">
            {examplePrompts.map((prompt, index) => (
              <button
                key={index}
                onClick={() => setDescription(prompt)}
                disabled={isGenerating}
                className="text-left text-xs text-slate-600 hover:text-blue-600 hover:bg-blue-50 p-3 rounded-lg border border-slate-200 w-full transition-colors disabled:opacity-50 hover:border-blue-200"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <p className="text-xs text-blue-800 font-medium mb-1">💡 Tips for better diagrams:</p>
          <ul className="text-xs text-blue-700 space-y-1">
            <li>Include decision points (if/then scenarios)</li>
            <li>Mention who performs each action</li>
            <li>Describe the sequence of steps clearly</li>
            <li>Include start and end conditions</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}
