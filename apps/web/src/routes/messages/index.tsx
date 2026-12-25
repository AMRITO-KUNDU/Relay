import { createFileRoute } from "@tanstack/react-router";
import { ChatFrame } from "@/components/chat-frame";

export const Route = createFileRoute("/messages/")({ component: MessagesPage });

function MessagesPage() {
  return <ChatFrame />;
}
