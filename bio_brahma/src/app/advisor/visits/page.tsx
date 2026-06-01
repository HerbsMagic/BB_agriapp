"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import {
  MapPin,
  CalendarCheck,
  Loader2,
  Plus,
  Camera,
  X,
  Send,
  Navigation,
  RefreshCw,
  User,
  Clock,
  ImageIcon,
  Search
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Visit {
  id: string;
  farmerName: string;
  visit_date: string;
  notes?: string;
  photo_url?: string;
  gps_lat?: number;
  gps_lon?: number;
}

interface VisitFarmer {
  id: string;
  full_name: string;
  plot?: {
    id: string;
    location_name?: string;
  };
}

export default function AdvisorVisitsPage() {
  const [visits, setVisits] = useState<Visit[]>([]);
  const [farmers, setFarmers] = useState<VisitFarmer[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Form state
  const [selectedFarmerId, setSelectedFarmerId] = useState("");
  const [notes, setNotes] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [gpsLat, setGpsLat] = useState<number | null>(null);
  const [gpsLon, setGpsLon] = useState<number | null>(null);
  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [viewerImage, setViewerImage] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [visitsRes, farmersRes] = await Promise.all([
        fetch("/api/advisor/visits"),
        fetch("/api/advisor/farmers")
      ]);
      const visitsData = await visitsRes.json();
      const farmersData = await farmersRes.json();
      if (Array.isArray(visitsData)) setVisits(visitsData);
      if (Array.isArray(farmersData)) setFarmers(farmersData);
    } catch (err) {
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const captureGPS = () => {
    setLocating(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setGpsLat(pos.coords.latitude);
          setGpsLon(pos.coords.longitude);
          setLocating(false);
        },
        (err) => {
          console.error(err);
          alert("Could not get location. Please allow location access.");
          setLocating(false);
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    } else {
      alert("Geolocation not supported.");
      setLocating(false);
    }
  };

  const handleSubmitVisit = async () => {
    if (!selectedFarmerId) {
      alert("Please select a farmer.");
      return;
    }
    if (!gpsLat || !gpsLon) {
      alert("Please capture your GPS location before logging a visit.");
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("farmer_id", selectedFarmerId);
      formData.append("notes", notes);
      if (gpsLat) formData.append("gps_lat", gpsLat.toString());
      if (gpsLon) formData.append("gps_lon", gpsLon.toString());
      if (photo) formData.append("photo", photo);

      // Find plot_id for the selected farmer
      const farmer = farmers.find(f => f.id === selectedFarmerId);
      if (farmer?.plot?.id) formData.append("plot_id", farmer.plot.id);

      const res = await fetch("/api/advisor/visits", {
        method: "POST",
        body: formData
      });
      const data = await res.json();
      if (data.success) {
        setShowForm(false);
        setSelectedFarmerId("");
        setNotes("");
        setPhoto(null);
        setGpsLat(null);
        setGpsLon(null);
        fetchData();
      }
    } catch (err) {
      console.error("Error logging visit:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  };

  const formatTime = (dateStr: string) => {
    return new Date(dateStr).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const filteredVisits = visits.filter(v => 
    v.farmerName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    v.notes?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col min-h-screen bg-slate-50/50 pb-20 md:pb-10">
      {/* Lightbox */}
      {viewerImage && (
        <div className="fixed inset-0 z-[200] bg-black/95 backdrop-blur-xl flex flex-col items-center justify-center p-4 animate-in fade-in duration-300" onClick={() => setViewerImage(null)}>
          <button onClick={() => setViewerImage(null)} className="absolute top-8 right-8 p-3 bg-white/10 hover:bg-white/20 rounded-full text-white">
            <X className="w-8 h-8" />
          </button>
          <img src={viewerImage} alt="Enlarged" className="max-w-full max-h-full object-contain rounded-lg" />
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 px-4 md:px-8 py-6 shadow-sm flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <CalendarCheck className="w-6 h-6 text-green-600" />
            Field Visits
          </h1>
          <p className="text-sm text-slate-500 font-medium mt-0.5">{visits.length} visits logged</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            className="flex items-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-4 py-2.5 rounded-xl text-sm font-bold transition-all shadow-sm active:scale-95"
            onClick={fetchData}
          >
            <RefreshCw className={cn("w-4 h-4", loading && "animate-spin")} />
          </button>
          <button
            onClick={() => { setShowForm(true); captureGPS(); }}
            className="flex items-center gap-2 bg-[#1e4632] text-white px-5 py-2.5 rounded-xl text-sm font-black uppercase tracking-widest shadow-lg shadow-green-900/10 hover:bg-[#153224] transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" />
            Log Visit
          </button>
        </div>
      </header>

      <main className="flex-1 p-4 md:p-8 space-y-6 max-w-3xl mx-auto w-full">

        {/* New Visit Form Modal */}
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
            <Card className="w-full max-w-md shadow-2xl animate-in zoom-in-95 duration-200 overflow-hidden rounded-3xl max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-white sticky top-0 z-10">
                <h2 className="font-black text-slate-900 text-xl tracking-tight uppercase">Log Field Visit</h2>
                <button onClick={() => setShowForm(false)} className="p-2 bg-slate-50 hover:bg-slate-100 rounded-full text-slate-400">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-5 bg-slate-50/50">
                {/* GPS Status */}
                <div className="bg-white p-4 rounded-2xl border border-slate-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Navigation className={cn("w-4 h-4", gpsLat ? "text-green-600" : "text-slate-400")} />
                      <span className="text-xs font-black text-slate-500 uppercase tracking-widest">GPS Location</span>
                    </div>
                    {locating ? (
                      <Loader2 className="w-4 h-4 animate-spin text-green-600" />
                    ) : gpsLat ? (
                      <span className="text-[10px] font-black text-green-600 bg-green-50 px-2 py-1 rounded-lg">✓ Captured</span>
                    ) : (
                      <button onClick={captureGPS} className="text-[10px] font-black text-green-600 bg-green-50 px-3 py-1 rounded-lg hover:bg-green-100">
                        Capture
                      </button>
                    )}
                  </div>
                  {gpsLat && gpsLon && (
                    <p className="text-[10px] text-slate-400 mt-2">{gpsLat.toFixed(6)}, {gpsLon.toFixed(6)}</p>
                  )}
                </div>

                {/* Farmer Selector */}
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Select Farmer</label>
                  <select
                    value={selectedFarmerId}
                    onChange={(e) => setSelectedFarmerId(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500"
                  >
                    <option value="">— Choose Farmer —</option>
                    {farmers.map(f => (
                      <option key={f.id} value={f.id}>{f.full_name} — {f.plot?.location_name || "No Plot"}</option>
                    ))}
                  </select>
                </div>

                {/* Visit Notes */}
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Visit Notes</label>
                  <textarea
                    placeholder="What did you observe? Any issues or recommendations..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 resize-none"
                    rows={4}
                  />
                </div>

                {/* Photo Upload */}
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Photo (Optional)</label>
                  {photo ? (
                    <div className="relative">
                      <img src={URL.createObjectURL(photo)} className="w-full h-48 object-cover rounded-2xl border-2 border-white shadow-lg" alt="Visit photo" />
                      <button onClick={() => setPhoto(null)} className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full shadow-lg">
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center w-full h-32 bg-white border-2 border-dashed border-slate-200 rounded-2xl cursor-pointer hover:bg-slate-50 transition-colors">
                      <Camera className="w-8 h-8 text-slate-300 mb-2" />
                      <span className="text-xs font-bold text-slate-400">Tap to take or choose photo</span>
                      <input type="file" accept="image/*" className="hidden" onChange={e => setPhoto(e.target.files?.[0] || null)} />
                    </label>
                  )}
                </div>
              </div>

              <div className="p-6 bg-white border-t border-slate-100 flex gap-3">
                <button
                  onClick={() => setShowForm(false)}
                  className="flex-1 py-4 rounded-2xl bg-slate-100 text-slate-400 font-black uppercase tracking-widest text-xs hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmitVisit}
                  disabled={submitting || !selectedFarmerId || !gpsLat}
                  className="flex-1 py-4 rounded-2xl bg-[#1e4632] text-white font-black uppercase tracking-widest text-xs shadow-lg shadow-green-900/20 flex items-center justify-center gap-2 active:scale-95 transition-all disabled:opacity-50"
                >
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  Log Visit
                </button>
              </div>
            </Card>
          </div>
        )}

        {/* Visit List */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="w-12 h-12 text-green-600 animate-spin" />
            <p className="text-slate-500 font-bold text-lg animate-pulse">Loading Visits...</p>
          </div>
        ) : visits.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <MapPin className="w-16 h-16 text-slate-200" />
            <p className="text-slate-400 font-bold text-lg uppercase tracking-widest">No visits logged yet</p>
            <p className="text-sm text-slate-400">Tap &quot;Log Visit&quot; to record your first field visit.</p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="relative w-full md:max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search by farmer name or notes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-4 rounded-2xl border border-slate-200 focus:outline-none focus:ring-4 focus:ring-green-500/10 focus:border-green-500 bg-white shadow-sm transition-all text-slate-900 font-medium"
              />
            </div>
            
            <div className="space-y-4">
              {filteredVisits.map((visit) => (
              <Card key={visit.id} className="p-5 border-none shadow-xl shadow-slate-200/50 hover:shadow-2xl transition-all border-l-4 border-green-400">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <User className="w-4 h-4 text-green-600" />
                      <h3 className="font-black text-slate-900 text-sm uppercase tracking-tight">{visit.farmerName}</h3>
                    </div>
                    <div className="flex items-center gap-3 text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                      <span className="flex items-center gap-1">
                        <Clock className="w-2.5 h-2.5" />
                        {formatDate(visit.visit_date)} · {formatTime(visit.visit_date)}
                      </span>
                    </div>
                  </div>
                  {visit.gps_lat && visit.gps_lon && (
                    <a
                      href={`https://www.google.com/maps?q=${visit.gps_lat},${visit.gps_lon}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-[10px] font-black text-green-600 bg-green-50 px-2.5 py-1.5 rounded-xl hover:bg-green-100 transition-colors border border-green-100"
                    >
                      <MapPin className="w-3 h-3" />
                      GPS
                    </a>
                  )}
                </div>

                {visit.notes && (
                  <p className="text-sm text-slate-600 leading-relaxed mb-3 bg-slate-50 p-3 rounded-xl">{visit.notes}</p>
                )}

                {visit.photo_url && (
                  <button
                    onClick={() => setViewerImage(visit.photo_url)}
                    className="rounded-xl overflow-hidden border border-black/5 hover:opacity-90 transition-opacity"
                  >
                    <img src={visit.photo_url} alt="Visit photo" className="w-full h-40 object-cover" />
                  </button>
                )}
              </Card>
            ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
