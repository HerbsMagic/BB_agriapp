"use client";

import { useState, useRef, useEffect } from "react";
import { 
  Mic, Camera, Video, Send, CheckCircle, Loader2, Plus,
  Image as ImageIcon, Play, Volume2, X, Search
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/components/LanguageProvider";

interface ChatWindowProps {
  messages: any[];
  currentUserId: string | null;
  onSendMessage: (formData: FormData) => Promise<void>;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  isModal?: boolean;
}

export function ChatWindow({ 
  messages, 
  currentUserId, 
  onSendMessage, 
  header, 
  footer,
  isModal = false
}: ChatWindowProps) {
  const [loading, setLoading] = useState(false);
  const [messageText, setMessageText] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [activePicker, setActivePicker] = useState<null | 'photo' | 'video'>(null);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [viewerImage, setViewerImage] = useState<string | null>(null);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const shouldScrollRef = useRef(true);
  const { t } = useLanguage();
  
  // Media states
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);

  // Refs
  const scrollRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const photoCameraInputRef = useRef<HTMLInputElement>(null);
  const photoGalleryInputRef = useRef<HTMLInputElement>(null);
  const videoCameraInputRef = useRef<HTMLInputElement>(null);
  const videoGalleryInputRef = useRef<HTMLInputElement>(null);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.currentTarget;
    const isBottom = target.scrollHeight - target.scrollTop <= target.clientHeight + 50;
    setIsAtBottom(isBottom);
    shouldScrollRef.current = isBottom;
  };

  useEffect(() => {
    if (shouldScrollRef.current && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];
      recorder.ondataavailable = (e) => { if (e.data.size > 0) audioChunksRef.current.push(e.data); };
      recorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: "audio/mpeg" });
        setAudioBlob(blob);
      };
      recorder.start();
      setIsRecording(true);
    } catch (err) {
      alert(t("chat.allowMic"));
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleVideoUpload = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 30 * 1024 * 1024) { alert(t("chat.videoTooLarge")); return; }
    setVideoFile(file);
    setActivePicker(null);
  };

  const handleSubmit = async () => {
    if (!messageText.trim() && !audioBlob && !imageFile && !videoFile) return;
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("message_text", messageText);
      if (audioBlob) formData.append("audio", audioBlob, "voice_note.mp3");
      if (imageFile) formData.append("image", imageFile);
      if (videoFile) formData.append("video", videoFile);

      await onSendMessage(formData);
      
      // Reset
      setMessageText("");
      setAudioBlob(null);
      setImageFile(null);
      setVideoFile(null);
      setShowReviewModal(false);
    } catch (err) {
      alert(t("chat.failedToSend"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={cn("flex flex-col bg-[#f0f2f5] font-sans overflow-hidden relative", isModal ? "h-full rounded-b-3xl" : "h-screen")}>
      {/* Lightbox */}
      {viewerImage && (
        <div className="fixed inset-0 z-[200] bg-black/95 backdrop-blur-xl flex flex-col items-center justify-center p-4 animate-in fade-in duration-300" onClick={() => setViewerImage(null)}>
          <button onClick={() => setViewerImage(null)} className="absolute top-8 right-8 p-3 bg-white/10 hover:bg-white/20 rounded-full text-white">
            <X className="w-8 h-8" />
          </button>
          <img src={viewerImage} alt="Enlarged" className="max-w-full max-h-full object-contain rounded-lg animate-in zoom-in-95" />
        </div>
      )}

      {/* Hidden Inputs */}
      <input type="file" accept="image/*" capture="environment" className="hidden" ref={photoCameraInputRef} onChange={e => { setImageFile(e.target.files?.[0] || null); setActivePicker(null); }} />
      <input type="file" accept="image/*" className="hidden" ref={photoGalleryInputRef} onChange={e => { setImageFile(e.target.files?.[0] || null); setActivePicker(null); }} />
      <input type="file" accept="video/*" capture="environment" className="hidden" ref={videoCameraInputRef} onChange={e => handleVideoUpload(e.target.files?.[0])} />
      <input type="file" accept="video/*" className="hidden" ref={videoGalleryInputRef} onChange={e => handleVideoUpload(e.target.files?.[0])} />

      {/* Choice Modal */}
      {activePicker && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center animate-in fade-in duration-200">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" onClick={() => setActivePicker(null)} />
            <div className="relative w-full max-w-md bg-white rounded-t-[32px] p-6 pb-12 shadow-2xl animate-in slide-in-from-bottom-full duration-300">
                <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-6" />
                <h3 className="text-center font-black text-slate-800 uppercase tracking-widest text-xs mb-6">{t("chat.attach")} {activePicker === 'photo' ? t("chat.photo") : t("chat.video")}</h3>
                <div className="grid grid-cols-2 gap-4">
                    <button onClick={() => activePicker === 'photo' ? photoCameraInputRef.current?.click() : videoCameraInputRef.current?.click()} className="flex flex-col items-center gap-3 p-6 rounded-3xl bg-[#1e4632] text-white shadow-lg active:scale-95 transition-transform">
                        {activePicker === 'photo' ? <Camera className="w-8 h-8" /> : <Video className="w-8 h-8" />}
                        <span className="font-bold text-[10px] uppercase">{t("chat.camera")}</span>
                    </button>
                    <button onClick={() => activePicker === 'photo' ? photoGalleryInputRef.current?.click() : videoGalleryInputRef.current?.click()} className="flex flex-col items-center gap-3 p-6 rounded-3xl bg-slate-100 text-slate-800 active:scale-95 transition-transform">
                        <ImageIcon className="w-8 h-8 text-slate-400" />
                        <span className="font-bold text-[10px] uppercase">{t("chat.gallery")}</span>
                    </button>
                </div>
            </div>
        </div>
      )}

      {/* Review & Confirm Modal */}
      {showReviewModal && (imageFile || videoFile || audioBlob) && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 animate-in fade-in duration-300">
            <div className="absolute inset-0 bg-slate-900/95 backdrop-blur-md" onClick={() => setShowReviewModal(false)} />
            <div className="relative w-full max-w-md bg-white rounded-[40px] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
                <div className="p-6 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                    <h3 className="font-black text-slate-800 uppercase tracking-widest text-xs">{t("chat.reviewUpdate")}</h3>
                    <button onClick={() => setShowReviewModal(false)} className="p-2 hover:bg-slate-200 rounded-full text-slate-400">
                        <X className="w-5 h-5" />
                    </button>
                </div>
                
                <div className="p-8 flex flex-col items-center justify-center min-h-[300px] bg-slate-50/50">
                    {imageFile && (
                        <img src={URL.createObjectURL(imageFile)} className="max-w-full max-h-[40vh] object-contain rounded-3xl shadow-2xl border-4 border-white" alt="Review" />
                    )}
                    {videoFile && (
                        <video src={URL.createObjectURL(videoFile)} controls className="max-w-full max-h-[40vh] rounded-3xl shadow-2xl border-4 border-white" />
                    )}
                    {audioBlob && (
                        <div className="w-full bg-white p-6 rounded-3xl shadow-xl border border-slate-100 flex flex-col items-center gap-4">
                            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center animate-pulse">
                                <Volume2 className="w-8 h-8 text-red-600" />
                            </div>
                            <p className="text-[10px] font-black text-slate-400 uppercase">{t("chat.voiceNoteReady")}</p>
                            <audio src={URL.createObjectURL(audioBlob)} controls className="w-full h-10" />
                        </div>
                    )}
                </div>

                <div className="p-6 grid grid-cols-2 gap-4 bg-white">
                    <button 
                        onClick={() => { setImageFile(null); setVideoFile(null); setAudioBlob(null); setShowReviewModal(false); }}
                        className="py-4 rounded-2xl bg-slate-100 text-slate-400 font-black uppercase tracking-widest text-[10px] hover:bg-red-50 hover:text-red-500 transition-colors"
                    >
                        {t("chat.discard")}
                    </button>
                    <button 
                        onClick={handleSubmit}
                        disabled={loading}
                        className="py-4 rounded-2xl bg-[#1e4632] text-white font-black uppercase tracking-widest text-[10px] shadow-lg shadow-green-900/20 flex items-center justify-center gap-2 active:scale-95 transition-all"
                    >
                        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                        {t("chat.confirmSend")}
                    </button>
                </div>
            </div>
        </div>
      )}

      {/* Header */}
      {header && <div className="shrink-0 z-10 relative">{header}</div>}

      {/* Chat Area */}
      <div 
        ref={scrollRef} 
        onScroll={handleScroll}
        className={cn("flex-1 overflow-y-auto p-4 space-y-4", !isModal && "pb-24")} // extra padding if not modal to clear nav
      >
        {messages.map((msg, i) => {
          const isMe = msg.sender_id === currentUserId;
          // Determine the user's role from msg.sender.role or fallback to logic
          // Note: you may need to adjust this depending on how currentUserId matches sender_id
          const senderRole = msg.sender?.role;
          const senderName = msg.sender?.full_name || (isMe ? t("chat.you") : t("chat.user"));

          return (
            <div key={i} className={cn("flex w-full", isMe ? "justify-end" : "justify-start animate-in slide-in-from-left-2")}>
                <div className={cn(
                    "max-w-[85%] p-3 rounded-2xl shadow-sm relative group",
                    isMe ? "bg-[#dcf8c6] text-slate-800 rounded-tr-none" : "bg-white text-slate-800 rounded-tl-none border border-slate-200"
                )}>
                    {/* Sender label */}
                    <p className={cn(
                      "text-[9px] font-black uppercase tracking-widest mb-1",
                      senderRole === "advisor" ? "text-green-700" : 
                      senderRole === "pm" ? "text-purple-600" : "text-blue-600"
                    )}>
                      {senderName} {senderRole ? `(${senderRole})` : ''}
                    </p>

                    {msg.message_text && <p className="text-sm leading-relaxed mb-1">{msg.message_text}</p>}
                    
                    {msg.image_url && (
                        <button 
                            onClick={() => setViewerImage(msg.image_url)}
                            className="mt-1 rounded-xl overflow-hidden border border-black/5 max-w-sm hover:opacity-90 transition-opacity"
                        >
                            <img src={msg.image_url} alt="Update" className="w-full h-auto object-cover max-h-80" />
                        </button>
                    )}

                    {msg.video_url && (
                        <div className="mt-1 rounded-xl overflow-hidden border border-black/5 bg-black">
                            <video src={msg.video_url} controls className="w-full h-auto max-h-80" />
                        </div>
                    )}

                    {msg.audio_url && (
                        <div className="mt-1 min-w-[200px] bg-black/5 rounded-xl p-2 flex items-center gap-2">
                            <audio src={msg.audio_url} controls className="w-full h-8 scale-90" />
                        </div>
                    )}

                    <div className="flex items-center justify-end gap-1 mt-1">
                        <p className="text-[9px] text-slate-400 font-bold uppercase">
                            {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                        {isMe && <CheckCircle className="w-2.5 h-2.5 text-blue-400" />}
                    </div>
                </div>
            </div>
          );
        })}
      </div>

      {/* Input Section (Wrapper handles layout) */}
      <div className="shrink-0 bg-white border-t border-slate-200 relative z-[60]">
        {/* Floating Media Previews (Positioned absolutely above input bar) */}
        {(imageFile || videoFile || audioBlob) && !showReviewModal && (
          <button 
              onClick={() => setShowReviewModal(true)}
              className="absolute -top-16 left-4 right-4 md:left-auto md:w-80 md:right-4 bg-white/90 backdrop-blur-md p-3 rounded-2xl border border-slate-200 shadow-xl flex items-center justify-between animate-in slide-in-from-bottom-4 active:scale-95 transition-transform"
          >
              <div className="flex items-center gap-4 text-left">
                  <div className="relative group">
                      {imageFile && <img src={URL.createObjectURL(imageFile)} className="w-10 h-10 object-cover rounded-lg shadow-sm border border-white" />}
                      {videoFile && <div className="w-10 h-10 bg-black rounded-lg flex items-center justify-center"><Play className="w-4 h-4 text-white" /></div>}
                      {audioBlob && <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center"><Volume2 className="w-4 h-4 text-red-600" /></div>}
                      <div className="absolute inset-0 bg-black/20 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <Search className="w-3 h-3 text-white" />
                      </div>
                  </div>
                  <div>
                      <p className="text-[10px] font-black text-slate-900 uppercase">{t("chat.tapToReview")}</p>
                  </div>
              </div>
              <div 
                  onClick={(e) => { e.stopPropagation(); setImageFile(null); setVideoFile(null); setAudioBlob(null); }} 
                  className="p-2 bg-slate-100/50 hover:bg-red-50 hover:text-red-500 rounded-full text-slate-400 transition-colors"
              >
                  <X className="w-4 h-4" />
              </div>
          </button>
        )}

        <div className="p-3 pt-4 pb-4 md:pb-6">
            <div className="max-w-3xl mx-auto flex items-center gap-3 px-2">
                <button 
                    onClick={() => setActivePicker(activePicker ? null : 'photo')}
                    className="p-3 text-slate-400 hover:bg-slate-100 rounded-full transition-all hover:text-[#1e4632]"
                >
                    <Plus className={cn("w-6 h-6 transition-transform duration-300", activePicker && "rotate-45")} />
                </button>

                <div className="flex-1 bg-slate-100 rounded-[24px] px-4 py-2 border border-slate-200 flex items-center">
                    <textarea 
                        rows={1}
                        placeholder={t("chat.typeMessage")}
                        className="w-full bg-transparent border-none outline-none text-sm py-1.5 resize-none text-slate-800 placeholder:text-slate-400"
                        value={messageText}
                        onChange={e => setMessageText(e.target.value)}
                        style={{ height: 'auto' }}
                        onInput={(e) => {
                            const target = e.target as HTMLTextAreaElement;
                            target.style.height = 'auto';
                            target.style.height = `${Math.min(target.scrollHeight, 120)}px`;
                        }}
                    />
                    {!messageText && (
                        <button 
                            onClick={() => setActivePicker('video')}
                            className="ml-2 p-1 text-slate-400 hover:text-[#1e4632]"
                        >
                            <Camera className="w-5 h-5" />
                        </button>
                    )}
                </div>

                {(!messageText && !imageFile && !videoFile && !audioBlob) ? (
                    <button 
                        onClick={isRecording ? stopRecording : startRecording}
                        className={cn(
                            "p-4 rounded-full transition-all shadow-lg active:scale-90 shrink-0",
                            isRecording ? "bg-red-500 text-white animate-pulse" : "bg-[#1e4632] text-white"
                        )}
                    >
                        <Mic className="w-6 h-6" />
                    </button>
                ) : (
                    <button 
                        onClick={handleSubmit}
                        disabled={loading}
                        className="p-4 bg-[#1e4632] text-white rounded-full shadow-lg active:scale-90 disabled:opacity-50 transition-all shrink-0"
                    >
                        {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Send className="w-6 h-6" />}
                    </button>
                )}
            </div>

            {/* Custom Footer (e.g., Resolve Checkbox for PM) */}
            {footer && <div className="max-w-3xl mx-auto px-2 mt-4">{footer}</div>}
        </div>
      </div>
    </div>
  );
}
