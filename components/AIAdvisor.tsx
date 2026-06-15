"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import { Send, Bot, User, Loader, Brain } from "lucide-react";
import type { UserLite } from "@/lib/api";

interface Message { role: "user" | "assistant"; content: string; }

function buildContext(user: UserLite): string {
  const s = user.skills;
  const lv = user.leveling;
  return `
Player: ${user.username} | Level ${lv.level} | ${user.country}
Skill points available: ${lv.availableSkillPoints} | Free resets: ${lv.freeReset}

ECONOMY SKILLS:
- Entrepreneurship: total ${s.entrepreneurship?.total ?? 0}, level ${s.entrepreneurship?.level ?? 0}, bar ${s.entrepreneurship?.currentBarValue?.toFixed(0) ?? 0}/${s.entrepreneurship?.total ?? 0}, regen +${s.entrepreneurship?.hourlyBarRegen ?? 0}/h
- Production: total ${s.production?.total ?? 0}, level ${s.production?.level ?? 0}, bar ${s.production?.currentBarValue?.toFixed(0) ?? 0}/${s.production?.total ?? 0}, regen +${s.production?.hourlyBarRegen ?? 0}/h
- Companies: ${s.companies?.total ?? 0} slots
- Management: ${s.management?.total ?? 0} employee cap

RESOURCES:
- Health: ${s.health?.currentBarValue?.toFixed(0) ?? 0}/${s.health?.total ?? 0} (+${s.health?.hourlyBarRegen ?? 0}/h)
- Energy: ${s.energy?.currentBarValue?.toFixed(0) ?? 0}/${s.energy?.total ?? 0} (+${s.energy?.hourlyBarRegen ?? 0}/h)
- Hunger: ${s.hunger?.currentBarValue?.toFixed(0) ?? 0}/${s.hunger?.total ?? 0}

RANKINGS:
- Wealth: #${user.rankings.userWealth?.rank ?? "?"} (${user.rankings.userWealth?.tier ?? "?"}, value: ${user.rankings.userWealth?.value ?? 0})
- Level rank: #${user.rankings.userLevel?.rank ?? "?"}
- Referrals: #${user.rankings.userReferrals?.rank ?? "?"}

Daily XP left: ${lv.dailyXpLeft} | Total XP: ${lv.totalXp.toLocaleString()}
`.trim();
}

const QUICK = [
  "What's the best company setup for my level?",
  "How should I spend my skill points for max income?",
  "Which items should I produce and sell right now?",
  "Give me a daily routine to grow my wealth fast",
  "How many workers should I hire per company?",
  "What's the fastest way to climb the wealth ranking?",
];

function renderContent(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**")
      ? <strong key={i} style={{ color: "var(--gold2)", fontWeight: 600 }}>{part.slice(2, -2)}</strong>
      : <span key={i}>{part}</span>
  );
}

export default function AIAdvisor({ user }: { user: UserLite }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const context = buildContext(user);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const send = useCallback(async (text: string) => {
    if (!text.trim() || streaming) return;
    const userMsg: Message = { role: "user", content: text.trim() };
    const newMessages = [...messages, userMsg];
    setMessages([...newMessages, { role: "assistant", content: "" }]);
    setInput("");
    setStreaming(true);
    abortRef.current = new AbortController();

    try {
      const res = await fetch("/api/advisor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages, playerContext: context }),
        signal: abortRef.current.signal,
      });
      if (!res.ok || !res.body) throw new Error("API error");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const raw = line.slice(6).trim();
          if (raw === "[DONE]") continue;
          try {
            const delta = JSON.parse(raw)?.delta?.text ?? "";
            if (delta) setMessages(prev => {
              const u = [...prev];
              u[u.length - 1] = { ...u[u.length - 1], content: u[u.length - 1].content + delta };
              return u;
            });
          } catch { /* skip */ }
        }
      }
    } catch (e: unknown) {
      if ((e as Error).name !== "AbortError") {
        setMessages(prev => {
          const u = [...prev];
          u[u.length - 1] = { role: "assistant", content: "⚠️ Set ANTHROPIC_API_KEY in Vercel environment variables to enable AI." };
          return u;
        });
      }
    } finally { setStreaming(false); }
  }, [messages, context, streaming]);

  return (
    <div className="flex flex-col" style={{ height: "calc(100vh - 320px)", minHeight: 460 }}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{ background: "var(--purple)", boxShadow: "0 0 12px rgba(139,92,246,0.35)" }}>
            <Brain size={15} color="white" />
          </div>
          <div>
            <div className="text-sm font-semibold flex items-center gap-1.5">
              AI Economy Advisor
              <span className="text-[9px] px-1.5 py-0.5 rounded-full font-bold"
                style={{ background: "rgba(139,92,246,0.2)", color: "var(--purple)" }}>LIVE</span>
            </div>
            <div className="text-[10px]" style={{ color: "var(--muted)" }}>Knows {user.username}&apos;s full profile</div>
          </div>
        </div>
        {messages.length > 0 && (
          <button onClick={() => { abortRef.current?.abort(); setMessages([]); }}
            className="text-xs px-3 py-1.5 rounded-lg" style={{ background: "var(--bg3)", border: "1px solid var(--border)", color: "var(--muted)" }}>
            Clear
          </button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto rounded-xl p-4 flex flex-col gap-3"
        style={{ background: "var(--bg3)", border: "1px solid var(--border)" }}>
        {messages.length === 0 && (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-6">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3"
              style={{ background: "rgba(139,92,246,0.1)", border: "1px solid rgba(139,92,246,0.2)" }}>
              <Brain size={20} style={{ color: "var(--purple)" }} />
            </div>
            <div className="text-sm font-semibold mb-1">Ask me anything</div>
            <div className="text-xs mb-5" style={{ color: "var(--muted)", maxWidth: 280 }}>
              I know your skills, company slots, and economic position. I&apos;ll give you specific, actionable advice.
            </div>
            <div className="grid grid-cols-1 gap-1.5 w-full max-w-md">
              {QUICK.map(q => (
                <button key={q} onClick={() => send(q)}
                  className="text-left px-3 py-2 rounded-lg text-xs transition-all"
                  style={{ background: "var(--bg4)", border: "1px solid var(--border)", color: "var(--muted)" }}
                  onMouseOver={e => { (e.currentTarget as HTMLElement).style.borderColor = "var(--border2)"; (e.currentTarget as HTMLElement).style.color = "var(--text)"; }}
                  onMouseOut={e => { (e.currentTarget as HTMLElement).style.borderColor = "var(--border)"; (e.currentTarget as HTMLElement).style.color = "var(--muted)"; }}>
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-2.5 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
            <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
              style={{
                background: msg.role === "user" ? "var(--accent)" : "var(--bg4)",
                border: msg.role === "assistant" ? "1px solid var(--border)" : "none",
              }}>
              {msg.role === "user" ? <User size={11} color="white" /> : <Bot size={11} style={{ color: "var(--purple)" }} />}
            </div>
            <div className={`max-w-[88%] px-3.5 py-2.5 rounded-xl text-xs ai-message ${msg.role === "user" ? "rounded-tr-sm" : "rounded-tl-sm"}`}
              style={{
                background: msg.role === "user" ? "var(--accent)" : "var(--bg4)",
                color: msg.role === "user" ? "white" : "var(--text)",
                border: msg.role === "assistant" ? "1px solid var(--border)" : "none",
                lineHeight: 1.7,
              }}>
              {msg.content === "" && streaming
                ? <span className="blink" style={{ color: "var(--muted)" }}>●●●</span>
                : msg.role === "assistant" ? renderContent(msg.content) : msg.content}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="mt-3 flex gap-2 items-end">
        <textarea value={input} onChange={e => setInput(e.target.value)} rows={1}
          onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }}
          placeholder="Ask about companies, skills, market strategy..."
          className="flex-1 px-3.5 py-2.5 rounded-xl text-xs outline-none resize-none"
          style={{ background: "var(--bg3)", border: "1px solid var(--border)", color: "var(--text)", maxHeight: 100 }}
          onFocus={e => e.target.style.borderColor = "var(--accent)"}
          onBlur={e => e.target.style.borderColor = "var(--border)"} />
        <button onClick={() => send(input)} disabled={streaming || !input.trim()}
          className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: input.trim() ? "var(--accent)" : "var(--bg3)", border: `1px solid ${input.trim() ? "var(--accent)" : "var(--border)"}` }}>
          {streaming ? <Loader size={14} style={{ color: "var(--muted)", animation: "spin 1s linear infinite" }} /> : <Send size={14} color={input.trim() ? "white" : "var(--muted2)"} />}
        </button>
      </div>
    </div>
  );
}
