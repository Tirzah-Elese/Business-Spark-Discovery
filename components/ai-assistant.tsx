"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Bot, Send, Loader2, Sparkles } from "lucide-react"
import { Badge } from "@/components/ui/badge"

interface AIAssistantProps {
  sparkType: "skills" | "passions" | "problems" | "monetization"
  userContext: any
  promptTemplates: Array<{
    label: string
    prompt: string
  }>
}

export function AIAssistant({ sparkType, userContext, promptTemplates }: AIAssistantProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [prompt, setPrompt] = useState("")
  const [response, setResponse] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const useTemplate = (template: string) => {
    setPrompt(template)
  }

  const handleSubmit = async (customPrompt?: string) => {
    const finalPrompt = customPrompt || prompt
    if (!finalPrompt.trim()) return

    setIsLoading(true)
    setResponse("")

    try {
      const res = await fetch("/api/ai-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: finalPrompt,
          context: JSON.stringify(userContext),
          sparkType,
        }),
      })

      if (!res.ok) throw new Error("Failed to get AI response")

      const reader = res.body?.getReader()
      const decoder = new TextDecoder()

      if (reader) {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          const text = decoder.decode(value)
          setResponse((prev) => prev + text)
        }
      }
    } catch (error) {
      setResponse("Sorry, I encountered an error. Please try again.")
    } finally {
      setIsLoading(false)
      if (!customPrompt) setPrompt("")
    }
  }

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {!isOpen ? (
        <Button
          onClick={() => setIsOpen(true)}
          size="lg"
          className="rounded-full shadow-lg h-14 w-14 bg-purple-600 hover:bg-purple-700"
        >
          <Bot className="w-6 h-6" />
        </Button>
      ) : (
        <Card className="w-96 shadow-2xl">
          <div className="bg-purple-600 text-white p-4 rounded-t-lg flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              <h3 className="font-semibold">AI Assistant</h3>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsOpen(false)}
              className="text-white hover:bg-purple-700"
            >
              ✕
            </Button>
          </div>

          <div className="p-4 space-y-4 max-h-96 overflow-y-auto">
            {/* Prompt Templates */}
            <div>
              <p className="text-sm font-medium mb-2">Quick Prompts:</p>
              <div className="flex flex-wrap gap-2">
                {promptTemplates.map((template, idx) => (
                  <Badge
                    key={idx}
                    variant="outline"
                    className="cursor-pointer hover:bg-purple-50"
                    onClick={() => useTemplate(template.prompt) && handleSubmit(template.prompt)}
                  >
                    {template.label}
                  </Badge>
                ))}
              </div>
            </div>

            {/* AI Response */}
            {(response || isLoading) && (
              <div className="bg-purple-50 p-3 rounded-lg">
                <div className="flex items-start gap-2">
                  <Bot className="w-5 h-5 text-purple-600 mt-1 flex-shrink-0" />
                  <div className="flex-1">
                    {isLoading && !response && (
                      <div className="flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span className="text-sm text-muted-foreground">Thinking...</span>
                      </div>
                    )}
                    <p className="text-sm whitespace-pre-wrap">{response}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Custom Prompt Input */}
            <div>
              <p className="text-sm font-medium mb-2">Ask me anything:</p>
              <div className="flex gap-2">
                <Textarea
                  placeholder="Type your question here..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault()
                      handleSubmit()
                    }
                  }}
                  rows={3}
                  className="resize-none"
                />
                <Button onClick={() => handleSubmit()} disabled={isLoading || !prompt.trim()} size="icon">
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}
