"use client";

import {
  ArrowLeft,
  MessageSquarePlus,
  MoreVertical,
  Paperclip,
  Phone,
  Search,
  Send,
  Smile,
  Trash2,
  Video,
} from "lucide-react";
import * as React from "react";
import { PageContainer } from "@/components/shell/page-header";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dropdown, DropdownItem } from "@/components/ui/dropdown";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Popover } from "@/components/ui/popover";
import { toast } from "@/components/ui/toast";
import { useTeamMap } from "@/hooks/use-crm";
import { useCollection } from "@/hooks/use-storage";
import { useDebounce } from "@/hooks/use-debounce";
import { KEYS } from "@/lib/storage";
import type { ChatMessage, Conversation } from "@/lib/types";
import { cn, timeAgo, uid } from "@/lib/utils";

const EMOJIS = [
  "😀",
  "😂",
  "👍",
  "🎉",
  "🙏",
  "🔥",
  "❤️",
  "👀",
  "✅",
  "🚀",
  "💡",
  "😅",
  "🤝",
  "📎",
  "⭐",
  "💯",
];
const REPLIES = [
  "Sounds good!",
  "Thanks for the update.",
  "I'll take a look.",
  "Let me check and get back to you.",
  "Perfect 👍",
  "Can we discuss this on a call?",
  "Great work!",
];

export default function MessagesPage() {
  const { data: conversations, update: updateConv } =
    useCollection<Conversation>(KEYS.conversations);
  const {
    data: messages,
    create: createMsg,
    replaceAll: replaceMessages,
  } = useCollection<ChatMessage>(KEYS.messages);
  const teamMap = useTeamMap();

  const [activeId, setActiveId] = React.useState<string | null>(null);
  const [draft, setDraft] = React.useState("");
  const [searchInput, setSearchInput] = React.useState("");
  const [query, setQuery] = React.useState("");
  const debouncedSearch = useDebounce(searchInput, 300);
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional
  React.useEffect(() => { setQuery(debouncedSearch); }, [debouncedSearch]);
  const [typing, setTyping] = React.useState(false);
  const scrollRef = React.useRef<HTMLDivElement>(null);

  const sorted = [...conversations]
    .filter((c) => !c.archived)
    .sort((a, b) => +new Date(b.lastMessageAt) - +new Date(a.lastMessageAt));
  const filtered = sorted.filter((c) => {
    const m = teamMap.get(c.participantId);
    return !query || m?.name.toLowerCase().includes(query.toLowerCase());
  });

  const active = conversations.find((c) => c.id === activeId);
  const activeMessages = messages
    .filter((m) => m.conversationId === activeId)
    .sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt));

  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll on new messages/typing
  React.useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [activeMessages.length, typing]);

  const openConversation = (id: string) => {
    setActiveId(id);
    const conv = conversations.find((c) => c.id === id);
    if (conv?.unread) updateConv(id, { unread: 0 });
    // mark messages read
    const unread = messages.filter(
      (m) => m.conversationId === id && !m.read && m.senderId !== "me",
    );
    if (unread.length)
      replaceMessages(
        messages.map((m) =>
          m.conversationId === id ? { ...m, read: true } : m,
        ),
      );
  };

  const send = () => {
    if (!draft.trim() || !active) return;
    const now = new Date().toISOString();
    const text = draft.trim();
    createMsg({
      id: uid("msg"),
      conversationId: active.id,
      senderId: "me",
      body: text,
      createdAt: now,
      read: true,
    });
    updateConv(active.id, { lastMessage: text, lastMessageAt: now });
    setDraft("");
    // Simulated reply
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      const reply = REPLIES[Math.floor(Math.random() * REPLIES.length)];
      const replyTime = new Date().toISOString();
      createMsg({
        id: uid("msg"),
        conversationId: active.id,
        senderId: active.participantId,
        body: reply,
        createdAt: replyTime,
        read: true,
      });
      updateConv(active.id, { lastMessage: reply, lastMessageAt: replyTime });
    }, 1600);
  };

  const participant = active ? teamMap.get(active.participantId) : null;

  return (
    <PageContainer className="h-[calc(100dvh-4rem)] max-w-none py-0 sm:p-0">
      <Card className="flex h-full overflow-hidden rounded-none shadow-none border-none">
        {/* Conversation list */}
        <div
          className={cn(
            "flex w-full flex-col border-r border-border sm:w-80 sm:shrink-0",
            activeId && "hidden sm:flex",
          )}
        >
          <div className="flex items-center justify-between gap-2 border-b border-border p-3">
            <h2 className="text-lg font-semibold">Messages</h2>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="New chat"
              onClick={() =>
                toast.info(
                  "New message",
                  "Select a teammate to start a conversation.",
                )
              }
            >
              <MessageSquarePlus className="size-4" />
            </Button>
          </div>
          <div className="p-3">
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search conversations…"
              startIcon={<Search />}
            />
          </div>
          <div className="flex-1 overflow-y-auto scrollbar-thin">
            {filtered.map((c) => {
              const m = teamMap.get(c.participantId);
              if (!m) return null;
              return (
                <button
                  type="button"
                  key={c.id}
                  onClick={() => openConversation(c.id)}
                  className={cn(
                    "flex w-full items-center gap-3 border-b border-border/50 px-3 py-3 text-left transition-colors hover:bg-muted/40",
                    activeId === c.id && "bg-accent",
                  )}
                >
                  <Avatar name={m.name} colorIndex={m.avatarColor} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate font-medium">{m.name}</p>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {timeAgo(c.lastMessageAt)}
                      </span>
                    </div>
                    <p
                      className={cn(
                        "truncate text-sm",
                        c.unread
                          ? "font-medium text-foreground"
                          : "text-muted-foreground",
                      )}
                    >
                      {c.lastMessage}
                    </p>
                  </div>
                  {c.unread > 0 && (
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-medium text-primary-foreground">
                      {c.unread}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Chat window */}
        <div
          className={cn(
            "flex min-w-0 flex-1 flex-col",
            !activeId && "hidden sm:flex",
          )}
        >
          {!active || !participant ? (
            <div className="flex flex-1 items-center justify-center">
              <EmptyState
                icon={MessageSquarePlus}
                title="Select a conversation"
                description="Choose a conversation from the list to start messaging."
              />
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3 border-b border-border p-3">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="sm:hidden"
                  onClick={() => setActiveId(null)}
                  aria-label="Back"
                >
                  <ArrowLeft className="size-4" />
                </Button>
                <Avatar
                  name={participant.name}
                  colorIndex={participant.avatarColor}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{participant.name}</p>
                  <p className="text-xs text-emerald-500">Online</p>
                </div>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Call"
                  onClick={() => toast.info("Calling…", participant.name)}
                >
                  <Phone className="size-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Video"
                  onClick={() =>
                    toast.info("Starting video…", participant.name)
                  }
                >
                  <Video className="size-4" />
                </Button>
                <Dropdown
                  align="end"
                  trigger={
                    <Button variant="ghost" size="icon-sm" aria-label="More">
                      <MoreVertical className="size-4" />
                    </Button>
                  }
                >
                  <DropdownItem
                    onSelect={() => {
                      updateConv(active.id, { archived: true });
                      setActiveId(null);
                      toast.success("Conversation archived");
                    }}
                  >
                    Archive
                  </DropdownItem>
                  <DropdownItem
                    icon={<Trash2 />}
                    destructive
                    onSelect={() => {
                      updateConv(active.id, { archived: true });
                      setActiveId(null);
                      toast.success("Conversation deleted");
                    }}
                  >
                    Delete
                  </DropdownItem>
                </Dropdown>
              </div>

              <div
                ref={scrollRef}
                className="flex-1 space-y-3 overflow-y-auto scrollbar-thin bg-muted/20 p-4"
              >
                {activeMessages.map((m) => {
                  const mine = m.senderId === "me";
                  return (
                    <div
                      key={m.id}
                      className={cn(
                        "flex",
                        mine ? "justify-end" : "justify-start",
                      )}
                    >
                      <div
                        className={cn(
                          "max-w-[75%] rounded-2xl px-3.5 py-2 text-sm shadow-xs",
                          mine
                            ? "rounded-br-sm bg-primary text-primary-foreground"
                            : "rounded-bl-sm bg-card border border-border",
                        )}
                      >
                        <p className="whitespace-pre-wrap wrap-break-word">
                          {m.body}
                        </p>
                        <p
                          className={cn(
                            "mt-1 text-[10px]",
                            mine
                              ? "text-primary-foreground/70"
                              : "text-muted-foreground",
                          )}
                        >
                          {new Date(m.createdAt).toLocaleTimeString("en-US", {
                            hour: "numeric",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    </div>
                  );
                })}
                {typing && (
                  <div className="flex justify-start">
                    <div className="flex items-center gap-1 rounded-2xl rounded-bl-sm border border-border bg-card px-3 py-2.5">
                      {[0, 1, 2].map((i) => (
                        <span
                          key={i}
                          className="size-1.5 animate-bounce rounded-full bg-muted-foreground/60"
                          style={{ animationDelay: `${i * 120}ms` }}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-end gap-2 border-t border-border p-3">
                <Popover
                  align="start"
                  side="top"
                  trigger={
                    <Button variant="ghost" size="icon" aria-label="Emoji">
                      <Smile className="size-5" />
                    </Button>
                  }
                >
                  {(close) => (
                    <div className="grid grid-cols-8 gap-1">
                      {EMOJIS.map((e) => (
                        <button
                          type="button"
                          key={e}
                          onClick={() => {
                            setDraft((d) => d + e);
                            close();
                          }}
                          className="rounded-md p-1.5 text-lg hover:bg-accent"
                        >
                          {e}
                        </button>
                      ))}
                    </div>
                  )}
                </Popover>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Attach"
                  onClick={() =>
                    toast.info(
                      "Attach file",
                      "File attachments are mocked in this demo.",
                    )
                  }
                >
                  <Paperclip className="size-5" />
                </Button>
                <textarea
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      send();
                    }
                  }}
                  placeholder="Type a message…"
                  rows={1}
                  className="max-h-32 min-h-9 flex-1 resize-none rounded-lg border border-input bg-card px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
                <Button
                  size="icon"
                  aria-label="Send"
                  onClick={send}
                  disabled={!draft.trim()}
                >
                  <Send className="size-4" />
                </Button>
              </div>
            </>
          )}
        </div>
      </Card>
    </PageContainer>
  );
}
