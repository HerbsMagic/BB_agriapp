"use client";

import { useState, useRef, useEffect } from "react";
import { 
  Mic, 
  Camera, 
  Video, 
  Send, 
  CheckCircle, 
  Loader2, 
  ArrowLeft, 
  Plus,
  Image as ImageIcon,
  Play,
  Volume2,
  X,
  User,
  Search
} from "lucide-react";
import { sendFarmerUpdate } from "@/app/farmer/actions";
import { ChatWindow } from "@/components/chat/ChatWindow";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/components/LanguageProvider";

export default function InputsClient() {
  const [messages, setMessages] = useState<any[]>([]);
  const [myId, setMyId] = useState<string | null>(null);
  const { t } = useLanguage();

  const fetchChat = async () => {
    try {
      const res = await fetch("/api/farmer/chat");
      const data = await res.json();
      if (data.messages) {
        setMessages(data.messages);
        setMyId(data.userId);
      }
    } catch (err) {
      console.error("Error fetching chat", err);
    }
  };

  useEffect(() => {
    fetchChat();
    const interval = setInterval(fetchChat, 5000);
    return () => clearInterval(interval);
  }, []);
  const handleSendMessage = async (formData: FormData) => {
    await sendFarmerUpdate(formData);
    fetchChat();
  };

  const header = (
    <div className="w-full bg-[#1e4632] text-white p-4 pr-6 flex items-center justify-between shadow-lg relative z-10">
      <div className="flex items-center gap-3">
          <Link href="/farmer/dashboard" className="p-1 hover:bg-white/10 rounded-full"><ArrowLeft className="w-6 h-6" /></Link>
          <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center border border-white/20">
                  <User className="w-6 h-6 text-white" />
              </div>
              <div>
                  <h1 className="text-sm font-bold leading-tight">{t("inputs.advisorName")}</h1>
                  <p className="text-[10px] text-green-200 font-bold uppercase tracking-widest">{t("inputs.supportActive")}</p>
              </div>
          </div>
      </div>
    </div>
  );

  return (
    <ChatWindow
      messages={messages}
      currentUserId={myId}
      onSendMessage={handleSendMessage}
      header={header}
    />
  );
}
