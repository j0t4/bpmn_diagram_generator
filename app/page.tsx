"use client"

import { useState } from "react"
import { ProcessInput } from "@/components/process-input"
import { BpmnViewer } from "@/components/bpmn-viewer"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export default function Home() {
  const [bpmnXml, setBpmnXml] = useState<string>("")
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string>("")
  const [lastGeneratedAt, setLastGeneratedAt] = useState<Date | null>(null)

  const handleGenerateDiagram = async (processDescription: string) => {
    setIsGenerating(true)
    setError("")

    try {
      const response = await fetch("/api/generate-bpmn", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ description: processDescription }),
      })

      if (!response.ok) {
        throw new Error("Failed to generate BPMN diagram")
      }

      const data = await response.json()
      setBpmnXml(data.xml)
      setLastGeneratedAt(new Date())
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <h1 className="text-4xl font-bold text-slate-900">BPMN Diagram Generator</h1>
            <Badge variant="secondary" className="bg-blue-100 text-blue-800 border-blue-200">
              AI-Powered
            </Badge>
          </div>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Describe your business process in natural language and watch it transform into a professional BPMN v2.0
            diagram
          </p>
          <div className="flex items-center justify-center gap-6 mt-4 text-sm text-slate-500">
            <span>✨ AI-Generated</span>
            <span>📊 BPMN v2.0 Standard</span>
            <span>💾 Downloadable XML</span>
            <span>🔍 Interactive Viewer</span>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 max-w-7xl mx-auto">
          <div className="space-y-6">
            <ProcessInput onGenerate={handleGenerateDiagram} isGenerating={isGenerating} />

            {error && (
              <Card className="p-4 border-red-200 bg-red-50">
                <p className="text-red-700 text-sm font-medium">Error generating diagram</p>
                <p className="text-red-600 text-sm mt-1">{error}</p>
              </Card>
            )}

            {lastGeneratedAt && !error && !isGenerating && (
              <Card className="p-4 border-green-200 bg-green-50">
                <p className="text-green-700 text-sm font-medium">✅ Diagram generated successfully!</p>
                <p className="text-green-600 text-xs mt-1">Generated at {lastGeneratedAt.toLocaleTimeString()}</p>
              </Card>
            )}
          </div>

          <div className="lg:sticky lg:top-8">
            <BpmnViewer xml={bpmnXml} isLoading={isGenerating} />
          </div>
        </div>

        <footer className="mt-16 text-center text-slate-500 text-sm">
          <div className="max-w-2xl mx-auto">
            <p className="mb-2">
              This tool generates BPMN v2.0 compliant diagrams that can be imported into professional modeling tools.
            </p>
            <p>
              For production use, integrate with Gemini Pro 2.5 or other AI providers for enhanced diagram generation.
            </p>
          </div>
        </footer>
      </div>
    </div>
  )
}
