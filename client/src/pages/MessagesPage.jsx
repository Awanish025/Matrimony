import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Ban,
  CheckCheck,
  Flag,
  Lock,
  MessageSquare,
  Send,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  blockMember,
  fetchConversationMessages,
  fetchConversations,
  sendChatMessage,
  submitModerationReport,
} from '../services/memberApi.js';
import { getSocket } from '../services/socketClient.js';
import { Button } from '../components/common/Button.jsx';
import { Modal } from '../components/common/Modal.jsx';
import { ConfirmDialog } from '../components/common/ConfirmDialog.jsx';
import { Input } from '../components/common/Input.jsx';

export function MessagesPage() {
  const { user } = useSelector((state) => state.auth);
  const [conversations, setConversations] = useState([]);
  const [selectedConv, setSelectedConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [peerTyping, setPeerTyping] = useState(false);

  const [blockOpen, setBlockOpen] = useState(false);
  const [reportMsg, setReportMsg] = useState(null);
  const [reportReason, setReportReason] = useState('');

  const bottomRef = useRef(null);

  const loadConversations = async () => {
    try {
      const list = await fetchConversations();
      setConversations(list);
      if (list.length > 0 && !selectedConv) {
        setSelectedConv(list[0]);
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    if (!selectedConv) return;
    fetchConversationMessages(selectedConv.id)
      .then((msgs) => {
        setMessages(msgs);
        setConversations((prev) =>
          prev.map((c) => (c.id === selectedConv.id ? { ...c, unreadCount: 0 } : c))
        );
      })
      .catch((err) => toast.error(err.message));
  }, [selectedConv?.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const onNewMessage = (payload) => {
      if (selectedConv && payload.conversationId === selectedConv.id) {
        setMessages((prev) => {
          if (prev.some((m) => String(m._id || m.id) === String(payload.id))) return prev;
          return [...prev, { ...payload, _id: payload.id }];
        });
      }
      setConversations((prev) =>
        prev.map((c) =>
          c.id === payload.conversationId
            ? {
                ...c,
                lastMessageText: payload.content,
                lastMessageAt: payload.createdAt,
                unreadCount:
                  selectedConv?.id === payload.conversationId ||
                  String(payload.senderId) === String(user?.id)
                    ? 0
                    : (c.unreadCount || 0) + 1,
              }
            : c
        )
      );
    };

    const onRead = ({ conversationId, readAt }) => {
      if (selectedConv?.id === conversationId) {
        setMessages((prev) =>
          prev.map((m) =>
            String(m.senderId) === String(user?.id) && !m.readAt ? { ...m, readAt } : m
          )
        );
      }
    };

    const onTyping = ({ fromUserId, isTyping }) => {
      if (selectedConv && String(selectedConv.peerUserId) === String(fromUserId)) {
        setPeerTyping(isTyping);
      }
    };

    socket.on('message:new', onNewMessage);
    socket.on('message:read', onRead);
    socket.on('typing:update', onTyping);

    return () => {
      socket.off('message:new', onNewMessage);
      socket.off('message:read', onRead);
      socket.off('typing:update', onTyping);
    };
  }, [selectedConv?.id, selectedConv?.peerUserId, user?.id]);

  const emitTyping = (isTyping) => {
    const socket = getSocket();
    if (socket && selectedConv) {
      socket.emit('typing:status', {
        recipientUserId: selectedConv.peerUserId,
        isTyping,
      });
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() || !selectedConv) return;
    setSending(true);
    emitTyping(false);
    try {
      const msg = await sendChatMessage(selectedConv.peerUserId, text.trim());
      setMessages((prev) => {
        if (prev.some((m) => String(m._id || m.id) === String(msg._id))) return prev;
        return [...prev, msg];
      });
      setText('');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSending(false);
    }
  };

  const handleBlock = async () => {
    if (!selectedConv) return;
    try {
      const res = await blockMember(selectedConv.peerUserId, 'Blocked from chat');
      toast.success(res.message);
      setBlockOpen(false);
      loadConversations();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleReportMessage = async (e) => {
    e.preventDefault();
    if (!reportMsg) return;
    try {
      const res = await submitModerationReport({
        targetType: 'message',
        targetUserId: selectedConv.peerUserId,
        targetMessageId: reportMsg._id || reportMsg.id,
        reason: reportReason,
        details: `Reported message: ${reportMsg.content}`,
      });
      toast.success(res.message);
      setReportMsg(null);
      setReportReason('');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <section className="bg-cream-50 py-8 sm:py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-700">
              Consent-First Real-Time Chat
            </span>
            <h1 className="mt-1 font-display text-3xl font-bold text-maroon-900">Messages</h1>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-gold-300 bg-white px-3.5 py-1.5 text-xs text-stone-600">
            <Lock className="h-3.5 w-3.5 text-gold-700" />
            Only mutually accepted matches can chat
          </div>
        </div>

        {loading ? (
          <div className="skeleton-shimmer h-[520px] rounded-2xl" />
        ) : conversations.length === 0 ? (
          <div className="rounded-2xl border border-cream-300 bg-white p-12 text-center shadow-card">
            <MessageSquare className="mx-auto h-10 w-10 text-maroon-300" />
            <h2 className="mt-3 font-display text-2xl font-bold text-maroon-900">
              No Conversations Yet
            </h2>
            <p className="mx-auto mt-1 max-w-md text-sm text-stone-600">
              Once an interest is mutually accepted, your secure conversation room opens here automatically.
            </p>
            <Link to="/interests">
              <Button variant="primary" className="mt-5">
                View Interests
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid h-[580px] overflow-hidden rounded-2xl border border-cream-300 bg-white shadow-card md:grid-cols-12">
            {/* Conversations List */}
            <aside className="overflow-y-auto border-r border-cream-200 md:col-span-4">
              {conversations.map((conv) => {
                const active = selectedConv?.id === conv.id;
                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => setSelectedConv(conv)}
                    className={`flex w-full items-center gap-3 border-b border-cream-100 px-4 py-3.5 text-left transition ${
                      active ? 'bg-maroon-50/80' : 'hover:bg-cream-50'
                    }`}
                  >
                    <img
                      src={conv.peerProfile?.primaryPhoto || '/images/bride-1.jpg'}
                      alt={conv.peerProfile?.displayName || 'Member'}
                      className="h-12 w-12 shrink-0 rounded-full object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-maroon-900">
                          {conv.peerProfile?.displayName || 'Patel Member'}
                        </p>
                        {conv.unreadCount > 0 && (
                          <span className="rounded-full bg-maroon-800 px-2 py-0.5 text-[10px] font-bold text-white">
                            {conv.unreadCount}
                          </span>
                        )}
                      </div>
                      <p className="truncate text-xs text-stone-500">
                        {conv.isBlocked ? 'Blocked' : conv.lastMessageText}
                      </p>
                    </div>
                  </button>
                );
              })}
            </aside>

            {/* Chat Window */}
            <div className="flex flex-col md:col-span-8">
              {selectedConv && (
                <>
                  <div className="flex items-center justify-between border-b border-cream-200 bg-cream-50/70 px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <img
                        src={selectedConv.peerProfile?.primaryPhoto || '/images/bride-1.jpg'}
                        alt=""
                        className="h-10 w-10 rounded-full object-cover"
                      />
                      <div>
                        <Link
                          to={`/profile/${selectedConv.peerProfile?.profileCode || ''}`}
                          className="font-display text-lg font-bold text-maroon-900 hover:underline"
                        >
                          {selectedConv.peerProfile?.displayName}
                        </Link>
                        <p className="text-xs text-stone-500">
                          {peerTyping
                            ? 'Typing...'
                            : `${selectedConv.peerProfile?.city || ''}, ${selectedConv.peerProfile?.state || ''}`}
                        </p>
                      </div>
                    </div>

                    {!selectedConv.isBlocked && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setBlockOpen(true)}
                        className="text-stone-600 hover:text-red-700"
                      >
                        <Ban className="h-4 w-4" />
                        Block
                      </Button>
                    )}
                  </div>

                  <div className="flex-1 space-y-3 overflow-y-auto bg-cream-50/30 p-5">
                    {messages.map((m) => {
                      const isMine = String(m.senderId) === String(user?.id);
                      return (
                        <div
                          key={m._id || m.id}
                          className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`group relative max-w-[75%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                              isMine
                                ? 'bg-maroon-800 text-cream-50'
                                : 'border border-cream-300 bg-white text-stone-800'
                            }`}
                          >
                            <p className="whitespace-pre-wrap break-words">{m.content}</p>
                            <div
                              className={`mt-1 flex items-center justify-end gap-1.5 text-[10px] ${
                                isMine ? 'text-gold-200' : 'text-stone-400'
                              }`}
                            >
                              <span>
                                {new Date(m.createdAt).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                              {isMine && (
                                <CheckCheck
                                  className={`h-3 w-3 ${
                                    m.readAt ? 'text-emerald-300' : 'opacity-60'
                                  }`}
                                />
                              )}
                              {!isMine && (
                                <button
                                  type="button"
                                  onClick={() => setReportMsg(m)}
                                  title="Report message"
                                  className="ml-1 opacity-0 transition group-hover:opacity-100 hover:text-red-600"
                                >
                                  <Flag className="h-3 w-3" />
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    <div ref={bottomRef} />
                  </div>

                  {selectedConv.isBlocked ? (
                    <div className="border-t border-cream-200 bg-red-50 px-5 py-3 text-center text-xs font-medium text-red-800">
                      Messaging is disabled because this conversation is blocked.
                    </div>
                  ) : (
                    <form
                      onSubmit={handleSend}
                      className="flex items-center gap-3 border-t border-cream-200 bg-white px-4 py-3"
                    >
                      <input
                        type="text"
                        value={text}
                        onChange={(e) => {
                          setText(e.target.value);
                          emitTyping(Boolean(e.target.value.trim()));
                        }}
                        placeholder="Write a respectful message..."
                        className="flex-1 rounded-xl border border-cream-300 bg-cream-50 px-4 py-2.5 text-sm focus:border-maroon-700 focus:outline-none"
                      />
                      <Button type="submit" variant="primary" disabled={sending || !text.trim()}>
                        <Send className="h-4 w-4" />
                        Send
                      </Button>
                    </form>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={blockOpen}
        onClose={() => setBlockOpen(false)}
        onConfirm={handleBlock}
        title="Block this member?"
        description="Blocking immediately prevents further messages or profile access between both accounts."
        confirmLabel="Block Member"
      />

      <Modal
        isOpen={Boolean(reportMsg)}
        onClose={() => setReportMsg(null)}
        title="Report Inappropriate Message"
      >
        <form onSubmit={handleReportMessage} className="space-y-4">
          <Input
            label="Reason"
            placeholder="e.g. Harassment, spam, disrespectful language"
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
            required
          />
          <div className="flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => setReportMsg(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Report Message
            </Button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
