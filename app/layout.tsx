import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import "./globals.css"

export const metadata: Metadata = {
  title: "BPMN Diagram Generator - AI-Powered Process Modeling",
  description:
    "Transform natural language process descriptions into professional BPMN v2.0 diagrams using AI. Create, visualize, and download business process models instantly.",
  generator: "v0.app",
  keywords: ["BPMN", "business process", "diagram generator", "AI", "process modeling", "workflow"],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        <style>{`
html {
  font-family: ${GeistSans.style.fontFamily};
  --font-sans: ${GeistSans.variable};
  --font-mono: ${GeistMono.variable};
}
        `}</style>
      </head>
      <body>{children}</body>
    </html>
  )
}
