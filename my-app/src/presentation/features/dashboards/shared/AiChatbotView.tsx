"use client";

import { useMemo, useState } from "react";
import { AuthenticatedUserProfile } from "@/domain/entities/AuthUser";
import { resolveDashboardRole } from "@/domain/value-objects/DashboardRole";
import {
  CHATBOT_QUICK_PROMPTS,
  ChatbotConversationItem,
  INITIAL_CHATBOT_CONVERSATIONS,
} from "@/lib/mock/aiChatbotMockData";
import { DonutStatusChart } from "@/presentation/components/dashboard/DashboardChart";
import {
  BedIcon,
  ChatBotIcon,
} from "@/presentation/components/dashboard/DashboardIcons";
import { UserOutlineIcon } from "@/presentation/components/icons/MediEdgeIcons";
import { AdminWorkspaceShell } from "@/presentation/features/dashboards/admin/AdminWorkspaceShell";
import { DoctorWorkspaceShell } from "@/presentation/features/dashboards/doctor/DoctorWorkspaceShell";
import { NurseWorkspaceShell } from "@/presentation/features/dashboards/nurse/NurseWorkspaceShell";
import { ReceptionistWorkspaceShell } from "@/presentation/features/dashboards/receptionist/ReceptionistWorkspaceShell";
import styles from "@/presentation/styles/dashboard.module.css";

interface AiChatbotViewProps {
  user: AuthenticatedUserProfile;
}

function PaperclipIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48" />
    </svg>
  );
}

function SendArrowIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m22 2-7 20-4-9-9-4Z" />
      <path d="M22 2 11 13" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 6h18" />
      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
    </svg>
  );
}

export function AiChatbotView({ user }: AiChatbotViewProps) {
  const [conversations, setConversations] = useState<ChatbotConversationItem[]>(
    INITIAL_CHATBOT_CONVERSATIONS
  );
  const [selectedConvId, setSelectedConvId] = useState<string>(
    INITIAL_CHATBOT_CONVERSATIONS[0]?.id ?? ""
  );
  const [draftInput, setDraftInput] = useState("");
  const [uiNotice, setUiNotice] = useState<string | null>(null);

  const activeConversation = useMemo(
    () =>
      conversations.find((c) => c.id === selectedConvId) ??
      conversations[0] ??
      null,
    [conversations, selectedConvId]
  );

  const handleNewChat = () => {
    const newId = `conv-${Date.now()}`;
    const newConv: ChatbotConversationItem = {
      id: newId,
      title: "New Hospital Query",
      timeLabel: "Just now",
      messages: [],
    };
    setConversations((prev) => [newConv, ...prev]);
    setSelectedConvId(newId);
    setDraftInput("");
    setUiNotice("Started a new local conversation preview.");
  };

  const handleClearHistory = () => {
    setConversations([]);
    setSelectedConvId("");
    setUiNotice("Chat history cleared for this frontend preview.");
  };

  const handleClearChat = () => {
    if (!activeConversation) return;
    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConversation.id ? { ...c, messages: [] } : c
      )
    );
    setUiNotice("Cleared messages in the active conversation.");
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draftInput.trim();
    if (!trimmed) return;

    const timestamp = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    if (!activeConversation) {
      const createdId = `conv-${Date.now()}`;
      setConversations([
        {
          id: createdId,
          title: trimmed.slice(0, 32),
          timeLabel: `Today • ${timestamp}`,
          messages: [
            {
              id: `msg-${Date.now()}`,
              sender: "user",
              content: trimmed,
              timestamp,
            },
          ],
        },
      ]);
      setSelectedConvId(createdId);
    } else {
      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeConversation.id
            ? {
                ...c,
                title: c.messages.length === 0 ? trimmed.slice(0, 32) : c.title,
                messages: [
                  ...c.messages,
                  {
                    id: `msg-${Date.now()}`,
                    sender: "user",
                    content: trimmed,
                    timestamp,
                  },
                ],
              }
            : c
        )
      );
    }

    setDraftInput("");
    setUiNotice(
      "Message added to UI preview (AI backend integration is not connected in this frontend phase)."
    );
  };

  const renderChatbotWorkspace = (searchQuery: string) => {
    const q = searchQuery.trim().toLowerCase();
    const visibleConversations = conversations.filter(
      (c) =>
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.messages.some((m) => m.content.toLowerCase().includes(q))
    );

    return (
      <div className={`${styles.chatbotLayout} ${styles.overlapRow}`}>
        {/* Left: Chat History Panel */}
        <aside className={styles.chatbotHistoryCard} aria-label="Chat History">
          <div className={styles.chatbotHistoryHeader}>
            <h2 className={styles.sectionTitle}>Chat History</h2>
            <button
              type="button"
              className={styles.primaryActionBtn}
              style={{ padding: "7px 13px", fontSize: "0.79rem" }}
              onClick={handleNewChat}
            >
              + New Chat
            </button>
          </div>

          <div className={styles.chatbotHistoryList}>
            {visibleConversations.length === 0 ? (
              <div className={styles.emptyState}>
                No saved conversations. Click + New Chat to start.
              </div>
            ) : (
              visibleConversations.map((conv) => {
                const isSelected = activeConversation?.id === conv.id;
                return (
                  <button
                    key={conv.id}
                    type="button"
                    className={`${styles.chatbotHistoryItem} ${
                      isSelected ? styles.chatbotHistoryItemActive : ""
                    }`}
                    onClick={() => {
                      setSelectedConvId(conv.id);
                      setUiNotice(null);
                    }}
                  >
                    <span
                      className={`${styles.iconCircle} ${styles.iconCircleSm} ${styles.toneBlue}`}
                      style={{ flexShrink: 0 }}
                    >
                      <ChatBotIcon width={15} height={15} />
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <div className={styles.chatbotHistoryTitle}>
                        {conv.title}
                      </div>
                      <div className={styles.chatbotHistoryTime}>
                        {conv.timeLabel}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          <button
            type="button"
            className={styles.secondaryActionBtn}
            style={{
              width: "100%",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
            }}
            onClick={handleClearHistory}
            disabled={conversations.length === 0}
          >
            <TrashIcon />
            <span>Clear History</span>
          </button>
        </aside>

        {/* Right: Main Conversation Area */}
        <section
          className={styles.chatbotMainCard}
          aria-label="MediEdge AI Chatbot Conversation"
        >
          <div className={styles.chatbotMainHeader}>
            <div className={styles.chatbotHeaderLeft}>
              <span className={`${styles.iconCircle} ${styles.toneCyan}`}>
                <ChatBotIcon width={20} height={20} />
              </span>
              <div>
                <h2 className={styles.sectionTitle}>MediEdge AI Chatbot</h2>
                <p className={styles.sectionSubtitle}>
                  Your smart hospital assistant, powered by local EdgeLLM
                </p>
              </div>
            </div>

            <div className={styles.actionRowCompact}>
              <span className={`${styles.badge} ${styles.badgeGreen}`}>
                UI Ready
              </span>
              <button
                type="button"
                className={styles.tableSecondaryBtn}
                onClick={handleClearChat}
                disabled={!activeConversation || activeConversation.messages.length === 0}
              >
                Clear Chat
              </button>
            </div>
          </div>

          <div className={styles.chatbotMessagesScroll}>
            <div className={styles.chatbotWelcomeBanner}>
              <div className={styles.listPrimary}>
                Welcome, {user.fullName} ({user.roleName})
              </div>
              <div className={styles.listSecondary} style={{ marginTop: 4 }}>
                Select a conversation from Chat History or choose a quick
                hospital prompt below to preview the interface.
              </div>
            </div>

            {activeConversation && activeConversation.messages.length > 0 ? (
              activeConversation.messages.map((msg) =>
                msg.sender === "user" ? (
                  <div key={msg.id} className={styles.chatbotMsgRowUser}>
                    <div className={styles.chatbotUserBubble}>
                      <div>{msg.content}</div>
                      <div
                        className={styles.listSecondary}
                        style={{ marginTop: 4, textAlign: "right" }}
                      >
                        {msg.timestamp}
                      </div>
                    </div>
                    <span
                      className={`${styles.iconCircle} ${styles.iconCircleSm} ${styles.toneBlue}`}
                    >
                      <UserOutlineIcon width={15} height={15} />
                    </span>
                  </div>
                ) : (
                  <div key={msg.id} className={styles.chatbotMsgRowAssistant}>
                    <span
                      className={`${styles.iconCircle} ${styles.iconCircleSm} ${styles.toneCyan}`}
                    >
                      <ChatBotIcon width={15} height={15} />
                    </span>
                    <div className={styles.chatbotAssistantBubble}>
                      <div>{msg.content}</div>

                      {msg.metricPreview && (
                        <div className={styles.chatbotMetricCard}>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 12,
                            }}
                          >
                            <span
                              className={`${styles.iconCircle} ${styles.toneBlue}`}
                            >
                              <BedIcon width={20} height={20} />
                            </span>
                            <div>
                              <div className={styles.listSecondary}>
                                {msg.metricPreview.label}
                              </div>
                              <div
                                style={{
                                  fontSize: "1.2rem",
                                  fontWeight: 700,
                                  color: "#0b2247",
                                }}
                              >
                                {msg.metricPreview.value}
                              </div>
                            </div>
                          </div>
                          <DonutStatusChart
                            percentage={msg.metricPreview.percentage}
                          />
                        </div>
                      )}

                      {msg.metricPreview?.followUp && (
                        <div className={styles.listSecondary}>
                          {msg.metricPreview.followUp}
                        </div>
                      )}

                      <div className={styles.listSecondary}>{msg.timestamp}</div>
                    </div>
                  </div>
                )
              )
            ) : (
              <div className={styles.emptyState}>
                No messages in this conversation yet. Choose a quick prompt or
                type a message below.
              </div>
            )}
          </div>

          {/* Quick Prompts */}
          <div className={styles.chatbotQuickPrompts}>
            {CHATBOT_QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                className={styles.chatbotPromptChip}
                onClick={() => setDraftInput(prompt)}
              >
                {prompt}
              </button>
            ))}
          </div>

          {uiNotice && (
            <div
              className={`${styles.feedbackBanner} ${styles.feedbackSuccess}`}
              role="status"
            >
              {uiNotice}
            </div>
          )}

          {/* Message Input Bar */}
          <form onSubmit={handleSendMessage} className={styles.chatbotComposer}>
            <button
              type="button"
              className={styles.tableSecondaryBtn}
              style={{ width: 34, padding: 0 }}
              aria-label="Attach hospital document (preview)"
              onClick={() =>
                setUiNotice("Attachment picker is a frontend UI preview control.")
              }
            >
              <PaperclipIcon />
            </button>
            <input
              type="text"
              className={styles.chatbotComposerInput}
              placeholder="Type your message..."
              aria-label="Type your message"
              value={draftInput}
              onChange={(e) => setDraftInput(e.target.value)}
            />
            <button
              type="submit"
              className={styles.chatbotSendBtn}
              aria-label="Send message"
            >
              <SendArrowIcon />
            </button>
          </form>
        </section>
      </div>
    );
  };

  const roleKey = resolveDashboardRole(user);

  if (roleKey === "doctor") {
    return (
      <DoctorWorkspaceShell
        user={user}
        heroHeading="Hospital AI Assistant"
        heroSubtitle="Your smart medical assistant, powered by EdgeLLM."
        heroStatus="Local AI Chatbot Workspace"
        searchPlaceholder="Search chat history..."
      >
        {({ searchQuery }) => renderChatbotWorkspace(searchQuery)}
      </DoctorWorkspaceShell>
    );
  }

  if (roleKey === "nurse") {
    return (
      <NurseWorkspaceShell
        user={user}
        heroHeading="Hospital AI Assistant"
        heroSubtitle="Your smart nursing & care assistant, powered by EdgeLLM."
        heroStatus="Local AI Chatbot Workspace"
        searchPlaceholder="Search chat history..."
      >
        {({ searchQuery }) => renderChatbotWorkspace(searchQuery)}
      </NurseWorkspaceShell>
    );
  }

  if (roleKey === "receptionist") {
    return (
      <ReceptionistWorkspaceShell
        user={user}
        heroHeading="Hospital AI Assistant"
        heroSubtitle="Your smart front-desk assistant, powered by EdgeLLM."
        heroStatus="Local AI Chatbot Workspace"
        searchPlaceholder="Search chat history..."
      >
        {({ searchQuery }) => renderChatbotWorkspace(searchQuery)}
      </ReceptionistWorkspaceShell>
    );
  }

  return (
    <AdminWorkspaceShell
      user={user}
      heroHeading="Hospital AI Assistant"
      heroSubtitle="Your smart administrative assistant, powered by EdgeLLM."
      heroStatus="Local AI Chatbot Workspace"
      searchPlaceholder="Search chat history..."
    >
      {({ searchQuery }) => renderChatbotWorkspace(searchQuery)}
    </AdminWorkspaceShell>
  );
}
