import { ChatInterface } from "@//components/chat-interface"

export default function ChatPage() {
  return (
    <div className="@container/main flex flex-1 flex-col h-full overflow-hidden">
      <div className="flex flex-col h-full py-4 md:py-6">
        <div className="px-4 lg:px-6 mb-4">
          <h1 className="text-2xl font-bold">AI Finance Assistant</h1>
          <p className="text-muted-foreground">
            Add transactions naturally using conversational language
          </p>
        </div>
        <div className="px-4 lg:px-6 flex-1 overflow-hidden">
          <ChatInterface />
        </div>
      </div>
    </div>
  )
}
