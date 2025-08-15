import { type NextRequest, NextResponse } from "next/server"
import { generateBpmnXml } from "@/lib/ai-service"

export async function POST(request: NextRequest) {
  try {
    const { description } = await request.json()

    if (!description || typeof description !== "string") {
      return NextResponse.json({ error: "Process description is required" }, { status: 400 })
    }

    const xml = await generateBpmnXml(description)

    return NextResponse.json({ xml })
  } catch (error) {
    console.error("Error generating BPMN:", error)
    return NextResponse.json({ error: "Failed to generate BPMN diagram" }, { status: 500 })
  }
}
