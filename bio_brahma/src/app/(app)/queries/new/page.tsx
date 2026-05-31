"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Camera, Mic, Square, Image as ImageIcon, Send, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function NewQueryPage() {
  const router = useRouter();
  const [description, setDescription] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];
      
      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: "audio/webm" });
        setAudioBlob(blob);
        // Stop all tracks to release microphone
        stream.getTracks().forEach(track => track.stop());
      };
      
      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
    } catch (err) {
      console.error("Microphone access denied:", err);
      alert("Please allow microphone access to record voice notes.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // In a real app, we'd upload this to Supabase Storage.
      // For now, just create a local object URL for preview.
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    
    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      // 1. Upload Media to Supabase Storage (Mocked for now)
      // const audioUrl = audioBlob ? await uploadToStorage(audioBlob) : null;
      // const imageUrl = imageFile ? await uploadToStorage(imageFile) : null;

      // 2. Create Query
      const { data: query, error: queryError } = await supabase
        .from('queries')
        .insert({
          farmer_id: user.id,
          issue_type: "General",
          status: "pending"
        })
        .select()
        .single();

      if (queryError) throw queryError;

      // 3. Create initial message
      const { error: msgError } = await supabase
        .from('query_messages')
        .insert({
          query_id: query.id,
          sender_id: user.id,
          message_text: description,
          // audio_url: audioUrl,
          // image_url: imageUrl
        });

      if (msgError) throw msgError;

      router.push("/dashboard");
    } catch (error) {
      console.error("Error submitting query:", error);
      alert("Failed to submit query. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-lg mx-auto pb-10">
      <div className="flex items-center space-x-3">
        <Link href="/dashboard" className="p-2 -ml-2 text-slate-500 hover:text-slate-900 rounded-full hover:bg-slate-100">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-xl font-bold tracking-tight text-slate-900">Ask Advisor</h1>
      </div>

      <Card>
        <CardContent className="p-6 space-y-6">
          {/* Text Input */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">What is the issue?</label>
            <textarea 
              className="w-full min-h-[100px] p-3 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="Describe what you see in the field... (or use voice record)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* Voice Record */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Add Voice Note (Optional)</label>
            <div className="flex items-center space-x-4">
              {!isRecording ? (
                <Button 
                  type="button" 
                  variant="outline" 
                  className="rounded-full w-12 h-12 p-0 border-primary text-primary hover:bg-primary/10"
                  onClick={startRecording}
                >
                  <Mic className="w-5 h-5" />
                </Button>
              ) : (
                <Button 
                  type="button" 
                  variant="destructive" 
                  className="rounded-full w-12 h-12 p-0 animate-pulse"
                  onClick={stopRecording}
                >
                  <Square className="w-4 h-4 fill-current" />
                </Button>
              )}
              <div className="flex-1 text-sm text-slate-500">
                {isRecording ? "Recording... Tap to stop" : audioBlob ? "Voice note recorded!" : "Tap to record voice"}
              </div>
            </div>
          </div>

          {/* Photo Upload */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Add Photo (Optional)</label>
            
            {imagePreview ? (
              <div className="relative rounded-lg overflow-hidden border border-slate-200 aspect-video">
                <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                <Button 
                  type="button"
                  variant="destructive" 
                  size="sm"
                  className="absolute top-2 right-2"
                  onClick={() => setImagePreview(null)}
                >
                  Remove
                </Button>
              </div>
            ) : (
              <div className="flex space-x-3">
                <Button 
                  type="button" 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Camera className="w-4 h-4 mr-2" /> Take Photo
                </Button>
                <Button 
                  type="button" 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <ImageIcon className="w-4 h-4 mr-2" /> Gallery
                </Button>
                <input 
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  ref={fileInputRef}
                  onChange={handleImageUpload}
                />
              </div>
            )}
          </div>

        </CardContent>
      </Card>

      <Button 
        className="w-full py-6 text-lg" 
        onClick={handleSubmit}
        disabled={submitting || (!description && !audioBlob && !imagePreview)}
      >
        <Send className="w-5 h-5 mr-2" />
        {submitting ? "Sending..." : "Send to Advisor"}
      </Button>
    </div>
  );
}
