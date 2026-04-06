"use client";

import { useState, useEffect, useRef, useCallback } from "react";

type ChatMessage = {
  id: number;
  nickname: string;
  message: string;
  createdAt: string;
};

const PEAT_NAMES = [
  "PeatGoblin", "BioPeater", "PeatLord", "RePeater", "PeatNPC",
  "PeatEnjoyer", "PeatHead", "PeatZealot", "PeatMode", "PeatBeast",
  "PeatCurious", "PeatSimp", "PeatChad", "PeatBro", "PeatMaxxer",
  "PeatPilled", "CompePeat", "DePeated", "UnDePeated", "PeatFuel",
];

function getOrCreateNickname(): string {
  if (typeof window === "undefined") return "PeatNPC#0000";
  const stored = localStorage.getItem("peat-nickname");
  if (stored) return stored;
  const name = PEAT_NAMES[Math.floor(Math.random() * PEAT_NAMES.length)];
  const num = Math.floor(1000 + Math.random() * 9000);
  const nickname = `${name}#${num}`;
  localStorage.setItem("peat-nickname", nickname);
  return nickname;
}

function nameColor(name: string): string {
  // Deterministic color from name
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  const colors = ["text-orange-400", "text-amber-400", "text-yellow-400", "text-emerald-400", "text-cyan-400", "text-blue-400", "text-purple-400", "text-pink-400", "text-red-400"];
  return colors[Math.abs(hash) % colors.length];
}

export function LiveChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [unread, setUnread] = useState(0);
  const [nickname] = useState(getOrCreateNickname);
  const bottomRef = useRef<HTMLDivElement>(null);
  const lastIdRef = useRef(0);
  const openRef = useRef(false);

  // Keep openRef in sync
  useEffect(() => { openRef.current = open; }, [open]);

  // Scroll to bottom when new messages or when opened
  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
      setUnread(0);
    }
  }, [messages, open]);

  // Poll for new messages
  const poll = useCallback(() => {
    const url = lastIdRef.current > 0
      ? `/api/chat?after=${lastIdRef.current}`
      : "/api/chat";

    fetch(url)
      .then((r) => r.json())
      .then((data: ChatMessage[]) => {
        if (data.length > 0) {
          setMessages((prev) => {
            const existingIds = new Set(prev.map((m) => m.id));
            const newMsgs = data.filter((m) => !existingIds.has(m.id));
            if (newMsgs.length === 0) return prev;
            if (!openRef.current) {
              setUnread((u) => u + newMsgs.length);
            }
            return [...prev, ...newMsgs];
          });
          const maxId = Math.max(...data.map((m) => m.id));
          if (maxId > lastIdRef.current) lastIdRef.current = maxId;
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    poll();
    const interval = setInterval(poll, 3000);
    return () => clearInterval(interval);
  }, [poll]);

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim()) return;

    const msg = input.trim();
    setInput("");

    fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nickname, message: msg }),
    })
      .then((r) => r.json())
      .then((data: ChatMessage) => {
        setMessages((prev) => {
          if (prev.some((m) => m.id === data.id)) return prev;
          return [...prev, data];
        });
        if (data.id > lastIdRef.current) lastIdRef.current = data.id;
      })
      .catch(() => {});
  }

  return (
    <div className="fixed bottom-6 left-6 z-50">
      {/* Chat window */}
      {open && (
        <div className="mb-3 w-80 h-96 bg-[#18150e]/95 border-2 border-[#302a20] rounded-2xl backdrop-blur-sm flex flex-col overflow-hidden animate-fade-in">
          {/* Header */}
          <div className="px-4 py-3 border-b border-[#302a20] flex items-center justify-between">
            <span className="text-sm font-semibold text-[#c8be9e]">Community Chat</span>
            <span className="text-[10px] text-[#6a6050]">{nickname}</span>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2" style={{ scrollbarWidth: "none" }}>
            {messages.length === 0 && (
              <p className="text-xs text-[#5a5040] text-center mt-8">No messages yet. Say something peaty.</p>
            )}
            {messages.map((m) => (
              <div key={m.id} className={m.nickname === nickname ? "text-right" : ""}>
                <span className={`text-[11px] font-semibold ${nameColor(m.nickname)}`}>
                  {m.nickname}
                </span>
                <p className="text-sm text-[#e0d8c8] leading-snug">{m.message}</p>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <form onSubmit={handleSend} className="p-3 border-t border-[#302a20] flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type something..."
              maxLength={500}
              className="flex-1 bg-[#0e0c08] border border-[#302a20] rounded-lg px-3 py-2 text-sm text-[#f5efe0] placeholder-[#5a5040] focus:outline-none focus:border-[#d4a54a]/40"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              className="bg-orange-500 text-white font-semibold text-sm px-4 py-2 rounded-lg border-b-[3px] border-orange-700 hover:border-b-[1px] hover:mt-[2px] active:border-b-0 active:mt-[3px] disabled:opacity-40 transition-all cursor-pointer"
            >
              Send
            </button>
          </form>
        </div>
      )}

      {/* Toggle button */}
      <button
        onClick={() => { setOpen(!open); if (!open) setUnread(0); }}
        className="px-5 py-3 rounded-full bg-orange-500 flex items-center gap-2 hover:bg-orange-600 transition-all cursor-pointer relative shadow-[0_4px_15px_rgba(249,115,22,0.3)]"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
        <span className="text-sm font-semibold text-white">Community Chat</span>
        {unread > 0 && (
          <div className="absolute -top-1 -right-1 w-5 h-5 bg-orange-500 rounded-full flex items-center justify-center">
            <span className="text-[10px] font-bold text-white">{unread > 9 ? "9+" : unread}</span>
          </div>
        )}
      </button>
    </div>
  );
}
