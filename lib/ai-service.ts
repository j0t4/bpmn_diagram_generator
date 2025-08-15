// AI Service for generating BPMN XML from natural language descriptions
// This can be easily adapted to use Gemini Pro 2.5 or other AI providers

const BPMN_SYSTEM_PROMPT = `You are an expert in BPMN (Business Process Model and Notation) v2.0. Your task is to convert natural language process descriptions into valid BPMN 2.0 XML.

Guidelines:
1. Always create valid BPMN 2.0 XML that can be rendered by bpmn.js
2. Use appropriate BPMN elements: Start Events, End Events, Tasks, Gateways, Sequence Flows
3. Include proper IDs for all elements
4. Use meaningful names for tasks and events
5. Structure the process logically with proper flow
6. Include decision points as gateways when mentioned
7. Use parallel gateways for concurrent activities
8. Always start with a Start Event and end with an End Event

Return only the BPMN XML, no additional text or explanations.`

export async function generateBpmnXml(description: string): Promise<string> {
  try {
    // Use actual AI service instead of mock
    const aiGeneratedXml = await generateBpmnWithAI(description, "gemini")
    return aiGeneratedXml
  } catch (error) {
    console.error("Error in AI service:", error)

    const errorMessage = error instanceof Error ? error.message : String(error)

    if (errorMessage.includes("SERVICE_DISABLED") || errorMessage.includes("403")) {
      console.log("Gemini API is not enabled. Using mock generation...")
      // Don't throw the error, just use fallback
    } else if (errorMessage.includes("GEMINI_API_KEY")) {
      console.log("Gemini API key not configured. Using mock generation...")
    } else {
      console.log("AI service error, falling back to mock generation:", errorMessage)
    }

    // Fallback to mock if AI fails
    const mockXml = generateMockBpmnXml(description)
    return mockXml
  }
}

// Mock function that generates basic BPMN XML based on keywords in the description
// This will be replaced with actual AI service integration
function generateMockBpmnXml(description: string): string {
  const processId = `Process_${Date.now()}`
  const startEventId = `StartEvent_1`
  const endEventId = `EndEvent_1`

  // Extract potential tasks from the description
  const tasks = extractTasksFromDescription(description)

  const elements = []
  const flows = []
  const shapes = []
  const edges = []

  // Start event
  elements.push(`    <bpmn:startEvent id="${startEventId}">`)
  elements.push(`      <bpmn:outgoing>Flow_start</bpmn:outgoing>`)
  elements.push(`    </bpmn:startEvent>`)

  // Tasks
  tasks.forEach((task, index) => {
    const taskId = `Task_${index + 1}`
    const incoming = index === 0 ? "Flow_start" : `Flow_${index}`
    const outgoing = index === tasks.length - 1 ? "Flow_end" : `Flow_${index + 1}`

    elements.push(`    <bpmn:task id="${taskId}" name="${escapeXml(task)}">`)
    elements.push(`      <bpmn:incoming>${incoming}</bpmn:incoming>`)
    elements.push(`      <bpmn:outgoing>${outgoing}</bpmn:outgoing>`)
    elements.push(`    </bpmn:task>`)
  })

  // End event
  elements.push(`    <bpmn:endEvent id="${endEventId}">`)
  elements.push(`      <bpmn:incoming>Flow_end</bpmn:incoming>`)
  elements.push(`    </bpmn:endEvent>`)

  // Sequence flows
  flows.push(`    <bpmn:sequenceFlow id="Flow_start" sourceRef="${startEventId}" targetRef="Task_1" />`)

  for (let i = 0; i < tasks.length - 1; i++) {
    flows.push(`    <bpmn:sequenceFlow id="Flow_${i + 1}" sourceRef="Task_${i + 1}" targetRef="Task_${i + 2}" />`)
  }

  flows.push(`    <bpmn:sequenceFlow id="Flow_end" sourceRef="Task_${tasks.length}" targetRef="${endEventId}" />`)

  // Diagram shapes
  shapes.push(`      <bpmndi:BPMNShape id="StartEvent_1_di" bpmnElement="${startEventId}">`)
  shapes.push(`        <dc:Bounds x="50" y="82" width="36" height="36" />`)
  shapes.push(`      </bpmndi:BPMNShape>`)

  tasks.forEach((task, index) => {
    const taskId = `Task_${index + 1}`
    const xPosition = 150 + index * 200

    shapes.push(`      <bpmndi:BPMNShape id="${taskId}_di" bpmnElement="${taskId}">`)
    shapes.push(`        <dc:Bounds x="${xPosition}" y="60" width="100" height="80" />`)
    shapes.push(`        <bpmndi:BPMNLabel />`)
    shapes.push(`      </bpmndi:BPMNShape>`)
  })

  const endX = 200 + tasks.length * 200
  shapes.push(`      <bpmndi:BPMNShape id="EndEvent_1_di" bpmnElement="${endEventId}">`)
  shapes.push(`        <dc:Bounds x="${endX}" y="82" width="36" height="36" />`)
  shapes.push(`      </bpmndi:BPMNShape>`)

  // Diagram edges
  edges.push(`      <bpmndi:BPMNEdge id="Flow_start_di" bpmnElement="Flow_start">`)
  edges.push(`        <di:waypoint x="86" y="100" />`)
  edges.push(`        <di:waypoint x="150" y="100" />`)
  edges.push(`      </bpmndi:BPMNEdge>`)

  for (let i = 0; i < tasks.length - 1; i++) {
    const startX = 250 + i * 200
    const endX = 150 + (i + 1) * 200
    edges.push(`      <bpmndi:BPMNEdge id="Flow_${i + 1}_di" bpmnElement="Flow_${i + 1}">`)
    edges.push(`        <di:waypoint x="${startX}" y="100" />`)
    edges.push(`        <di:waypoint x="${endX}" y="100" />`)
    edges.push(`      </bpmndi:BPMNEdge>`)
  }

  const finalStartX = 250 + (tasks.length - 1) * 200
  const finalEndX = 200 + tasks.length * 200
  edges.push(`      <bpmndi:BPMNEdge id="Flow_end_di" bpmnElement="Flow_end">`)
  edges.push(`        <di:waypoint x="${finalStartX}" y="100" />`)
  edges.push(`        <di:waypoint x="${finalEndX}" y="100" />`)
  edges.push(`      </bpmndi:BPMNEdge>`)

  // Construct final XML
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL" xmlns:bpmndi="http://www.omg.org/spec/BPMN/20100524/DI" xmlns:dc="http://www.omg.org/spec/DD/20100524/DC" xmlns:di="http://www.omg.org/spec/DD/20100524/DI" id="Definitions_1" targetNamespace="http://bpmn.io/schema/bpmn" exporter="bpmn-js (https://demo.bpmn.io)" exporterVersion="17.11.1">
  <bpmn:process id="${processId}" isExecutable="true">
${elements.join("\n")}
${flows.join("\n")}
  </bpmn:process>
  <bpmndi:BPMNDiagram id="BPMNDiagram_1">
    <bpmndi:BPMNPlane id="BPMNPlane_1" bpmnElement="${processId}">
${shapes.join("\n")}
${edges.join("\n")}
    </bpmndi:BPMNPlane>
  </bpmndi:BPMNDiagram>
</bpmn:definitions>`

  return xml
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

function extractTasksFromDescription(description: string): string[] {
  // Simple keyword-based task extraction
  // In production, this would be handled by AI
  const sentences = description.split(/[.!?]+/).filter((s) => s.trim().length > 0)
  const tasks: string[] = []

  sentences.forEach((sentence) => {
    const trimmed = sentence.trim()
    if (trimmed.length > 0) {
      // Extract action-oriented phrases
      const actionWords = [
        "process",
        "check",
        "verify",
        "send",
        "create",
        "update",
        "review",
        "approve",
        "submit",
        "generate",
        "validate",
        "confirm",
      ]
      const hasAction = actionWords.some((word) => trimmed.toLowerCase().includes(word))

      if (hasAction || tasks.length === 0) {
        // Clean up the sentence to make it a good task name
        let taskName = trimmed
          .replace(/^(the|a|an)\s+/i, "")
          .replace(/\s+/g, " ")
          .trim()

        if (taskName.length > 50) {
          taskName = taskName.substring(0, 47) + "..."
        }

        if (taskName.length > 0) {
          tasks.push(taskName)
        }
      }
    }
  })

  // Ensure we have at least one task
  if (tasks.length === 0) {
    tasks.push("Process Request")
  }

  // Limit to reasonable number of tasks
  return tasks.slice(0, 8)
}

// Function to integrate with actual AI services (Gemini Pro 2.5, etc.)
export async function generateBpmnWithAI(
  description: string,
  provider: "gemini" | "openai" | "anthropic" = "gemini",
): Promise<string> {
  if (provider === "gemini") {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY environment variable is not set")
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-pro:generateContent?key=" +
        process.env.GEMINI_API_KEY,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `${BPMN_SYSTEM_PROMPT}\n\nProcess Description: ${description}\n\nGenerate valid BPMN 2.0 XML that can be rendered by bpmn.js. Include proper positioning in the diagram section.`,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.3,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 8192,
          },
        }),
      },
    )

    if (!response.ok) {
      const errorText = await response.text()
      if (response.status === 403) {
        throw new Error(
          `Gemini API service is not enabled. Please enable the Generative Language API in your Google Cloud Console.`,
        )
      }
      throw new Error(`Gemini API error: ${response.status} - ${errorText}`)
    }

    const data = await response.json()

    if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
      throw new Error("Invalid response from Gemini API")
    }

    let xmlContent = data.candidates[0].content.parts[0].text

    // Clean up the response - remove any markdown formatting or extra text
    xmlContent = xmlContent
      .replace(/```xml\n?/g, "")
      .replace(/```\n?/g, "")
      .trim()

    // Ensure it starts with XML declaration
    if (!xmlContent.startsWith("<?xml")) {
      // Find the start of the XML content
      const xmlStart = xmlContent.indexOf("<?xml")
      if (xmlStart > -1) {
        xmlContent = xmlContent.substring(xmlStart)
      } else {
        // If no XML declaration found, look for the definitions tag
        const defsStart = xmlContent.indexOf("<bpmn:definitions")
        if (defsStart > -1) {
          xmlContent = '<?xml version="1.0" encoding="UTF-8"?>\n' + xmlContent.substring(defsStart)
        }
      }
    }

    return xmlContent
  }

  throw new Error(`AI provider "${provider}" not implemented`)
}
