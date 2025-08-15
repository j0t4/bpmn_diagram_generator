"use client"

import { useEffect, useRef, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Download, Maximize2, Loader2, ZoomIn, ZoomOut, RotateCcw } from "lucide-react"

interface BpmnViewerProps {
  xml: string
  isLoading: boolean
}

export function BpmnViewer({ xml, isLoading }: BpmnViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [viewer, setViewer] = useState<any>(null)
  const [error, setError] = useState<string>("")
  const [isViewerLoading, setIsViewerLoading] = useState(true)

  useEffect(() => {
    const loadBpmnJs = async () => {
      try {
        setIsViewerLoading(true)

        // Load BPMN.js from CDN
        if (!(window as any).BpmnJS) {
          const script = document.createElement("script")
          script.src = "https://unpkg.com/bpmn-js@17.11.1/dist/bpmn-viewer.development.js"
          script.onload = () => {
            initializeViewer()
          }
          script.onerror = () => {
            setError("Failed to load BPMN viewer. Please refresh the page.")
            setIsViewerLoading(false)
          }
          document.head.appendChild(script)
        } else {
          initializeViewer()
        }
      } catch (err) {
        console.error("Failed to load BPMN.js:", err)
        setError("Failed to load BPMN viewer. Please refresh the page.")
        setIsViewerLoading(false)
      }
    }

    const initializeViewer = () => {
      try {
        if (containerRef.current && (window as any).BpmnJS) {
          const BpmnViewer = (window as any).BpmnJS
          const newViewer = new BpmnViewer({
            container: containerRef.current,
            width: "100%",
            height: "500px",
          })

          setViewer(newViewer)
          setError("")
          setIsViewerLoading(false)
        }
      } catch (err) {
        console.error("Failed to initialize BPMN viewer:", err)
        setError("Failed to initialize BPMN viewer. Please refresh the page.")
        setIsViewerLoading(false)
      }
    }

    if (containerRef.current && !viewer) {
      loadBpmnJs()
    }
  }, [viewer])

  useEffect(() => {
    if (viewer && xml) {
      setError("")
      viewer
        .importXML(xml)
        .then(() => {
          const canvas = viewer.get("canvas")
          canvas.zoom("fit-viewport")
          setError("")
        })
        .catch((err: any) => {
          console.error("BPMN import error:", err)
          setError("Invalid BPMN XML format. Please try generating the diagram again.")
        })
    }
  }, [viewer, xml])

  const handleZoomIn = () => {
    if (viewer) {
      const canvas = viewer.get("canvas")
      canvas.zoom(canvas.zoom() * 1.2)
    }
  }

  const handleZoomOut = () => {
    if (viewer) {
      const canvas = viewer.get("canvas")
      canvas.zoom(canvas.zoom() * 0.8)
    }
  }

  const handleResetView = () => {
    if (viewer) {
      const canvas = viewer.get("canvas")
      canvas.zoom("fit-viewport")
    }
  }

  const handleDownload = () => {
    if (xml) {
      try {
        const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, "-")
        const filename = `bpmn-diagram-${timestamp}.bpmn`

        const blob = new Blob([xml], { type: "application/xml" })
        const url = URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = filename
        a.style.display = "none"
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
      } catch (error) {
        console.error("Download failed:", error)
        alert("Failed to download the BPMN file. Please try again.")
      }
    }
  }

  return (
    <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-slate-800">BPMN Diagram</CardTitle>
            <CardDescription>Your generated business process diagram</CardDescription>
          </div>
          {xml && viewer && !error && (
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleZoomIn}
                className="text-slate-600 hover:text-slate-800 bg-transparent"
              >
                <ZoomIn className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleZoomOut}
                className="text-slate-600 hover:text-slate-800 bg-transparent"
              >
                <ZoomOut className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleResetView}
                className="text-slate-600 hover:text-slate-800 bg-transparent"
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleDownload}
                className="text-slate-600 hover:text-slate-800 bg-transparent"
              >
                <Download className="h-4 w-4 mr-1" />
                Download
              </Button>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="relative">
          {(isLoading || isViewerLoading) && (
            <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-10 flex items-center justify-center rounded-lg">
              <div className="text-center">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-2" />
                <p className="text-sm text-slate-600">
                  {isViewerLoading ? "Loading BPMN viewer..." : "Generating your BPMN diagram..."}
                </p>
              </div>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          {!xml && !isLoading && !error && !isViewerLoading && (
            <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-lg p-12 text-center">
              <Maximize2 className="h-12 w-12 text-slate-400 mx-auto mb-4" />
              <p className="text-slate-600 font-medium mb-2">No diagram yet</p>
              <p className="text-slate-500 text-sm">Describe your process and generate a BPMN diagram to see it here</p>
            </div>
          )}

          <div
            ref={containerRef}
            className={`rounded-lg overflow-hidden border border-slate-200 ${!xml || error ? "hidden" : ""}`}
            style={{ minHeight: "500px", backgroundColor: "#fafafa" }}
          />
        </div>
      </CardContent>
    </Card>
  )
}
