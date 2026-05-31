"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { UserPlus, Shield, Phone, Search, Info, X, CheckCircle2, Loader2 } from "lucide-react";
import { PhoneEmailWidget } from "@/components/PhoneEmailWidget";

export default function PmUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [userJsonUrl, setUserJsonUrl] = useState<string | null>(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [selectedRole, setSelectedRole] = useState("Farmer");
  const [submitting, setSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [formError, setFormError] = useState<string | null>(null);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [assigning, setAssigning] = useState(false);
  const [activeTab, setActiveTab] = useState<"my" | "discover">("my");
  const [claiming, setClaiming] = useState<string | null>(null);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const url = activeTab === "discover" ? "/api/pm/users?unassigned=true" : "/api/pm/users";
      const res = await fetch(url);
      const data = await res.json();
      if (Array.isArray(data)) {
        setUsers(data);
      }
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [activeTab]);

  const handlePhoneSuccess = async (url: string) => {
    setUserJsonUrl(url);
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userJsonUrl) return;

    setSubmitting(true);
    setFormError(null);
    try {
      const res = await fetch("/api/pm/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: `${firstName} ${lastName}`.trim(),
          user_json_url: userJsonUrl,
          role: selectedRole
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create user");

      setIsModalOpen(false);
      setUserJsonUrl(null);
      setFirstName("");
      setLastName("");
      fetchUsers();
    } catch (error: any) {
      setFormError(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.phone_number?.includes(searchQuery) ||
      user.role?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesRole = roleFilter === "all" || user.role?.toLowerCase() === roleFilter;

    return matchesSearch && matchesRole;
  });

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 px-4 py-4 shadow-sm flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Users</h1>
          <p className="text-sm text-slate-500">Access Management</p>
        </div>
        <button 
          className="flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white px-4 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-green-200 transition-all active:scale-95"
          onClick={() => {
            setFormError(null);
            setUserJsonUrl(null);
            setIsModalOpen(true);
          }}
        >
          <UserPlus className="w-4 h-4" />
          Add New User
        </button>
      </header>

      <main className="flex-1 p-4 md:p-8 space-y-6">
        {/* Tabs */}
        <div className="flex items-center gap-2 p-1 bg-slate-100 rounded-xl w-fit">
          <button 
            onClick={() => setActiveTab("my")}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
              activeTab === "my" ? "bg-white text-green-700 shadow-sm" : "text-slate-500 hover:text-slate-700"
            }`}
          >
            My Users
          </button>
          <button 
            onClick={() => setActiveTab("discover")}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
              activeTab === "discover" ? "bg-white text-green-700 shadow-sm" : "text-slate-500 hover:text-slate-700"
            }`}
          >
            Discover Farmers
          </button>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-col md:flex-row gap-4 items-center">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search users by name, phone or role..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white shadow-sm text-slate-900"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="w-full md:w-auto px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white shadow-sm text-slate-900 font-medium"
          >
            <option value="all">All Roles</option>
            <option value="farmer">Farmer</option>
            <option value="advisor">Advisor</option>
            <option value="project manager">Project Manager</option>
          </select>
        </div>

        {/* User List */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <Loader2 className="w-10 h-10 text-green-600 animate-spin" />
            <p className="text-slate-500 font-medium">Loading users...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pb-20 md:pb-8">
            {filteredUsers.map((user) => (
              <Card key={user.id} className="p-4 flex flex-col gap-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-slate-800">{user.full_name}</h3>
                    <div className="flex items-center text-slate-500 text-sm mt-1">
                      <Phone className="w-3.5 h-3.5 mr-1.5 text-slate-400" />
                      {user.phone_number}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between pt-3 border-t border-slate-100 mt-auto">
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-slate-400" />
                    <span className="text-sm font-bold text-slate-800 capitalize">{user.role}</span>
                  </div>
                  
                  {activeTab === "my" && user.role === 'farmer' && (
                    <button 
                      onClick={() => {
                        setSelectedUser(user);
                        setIsAssignModalOpen(true);
                      }}
                      className="text-[10px] bg-green-50 hover:bg-green-100 text-green-700 font-bold px-2 py-1.5 rounded-lg transition-colors flex items-center gap-1 border border-green-100"
                    >
                      <UserPlus className="w-3 h-3" />
                      {user.advisor_id ? "Change Advisor" : "Assign Advisor"}
                    </button>
                  )}

                  {activeTab === "discover" && (
                    <button 
                      onClick={async () => {
                        setClaiming(user.id);
                        try {
                          const res = await fetch("/api/pm/users/claim", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ userId: user.id })
                          });
                          if (!res.ok) throw new Error("Failed to claim");
                          fetchUsers();
                        } catch (e: any) {
                          alert(e.message);
                        } finally {
                          setClaiming(null);
                        }
                      }}
                      disabled={!!claiming}
                      className="text-[10px] bg-green-600 hover:bg-green-700 text-white font-bold px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1 shadow-sm"
                    >
                      {claiming === user.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <UserPlus className="w-3 h-3" />}
                      Add to My Project
                    </button>
                  )}
                </div>
              </Card>
            ))}
            {filteredUsers.length === 0 && (
              <div className="col-span-full py-20 text-center">
                <p className="text-slate-500">No users found.</p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Add User Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 backdrop-blur-sm">
          <Card className="w-full max-w-sm bg-white rounded-xl shadow-xl overflow-hidden flex flex-col animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50">
              <h2 className="text-lg font-bold text-slate-800">Add New User</h2>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form 
              className="p-4 space-y-4"
              onSubmit={handleCreateUser}
            >
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider">First Name</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="e.g. Rahul" 
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-2.5 text-sm text-slate-900 focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none" 
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Last Name</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="e.g. Sharma" 
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-2.5 text-sm text-slate-900 focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none" 
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Phone Number Verification</label>
                
                {userJsonUrl ? (
                  <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg animate-in fade-in zoom-in duration-200">
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                    <span className="text-sm font-semibold text-green-800">Phone Verified via OTP</span>
                    <button 
                      type="button"
                      onClick={() => setUserJsonUrl(null)}
                      className="ml-auto text-xs text-red-500 font-bold hover:underline"
                    >
                      Change
                    </button>
                  </div>
                ) : (
                  <div className="border border-slate-200 bg-slate-50 rounded-lg p-2 flex items-center justify-center min-h-[80px]">
                    <PhoneEmailWidget onSuccess={handlePhoneSuccess} />
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Assign Role</label>
                <select 
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2.5 text-sm text-slate-900 focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none bg-white"
                >
                  <option value="Farmer">Farmer</option>
                  <option value="Advisor">Advisor</option>
                  <option value="Project Manager">Project Manager</option>
                </select>
              </div>

              {formError && (
                <div className="p-3 text-xs font-bold text-red-600 bg-red-50 border border-red-200 rounded-lg animate-in fade-in slide-in-from-top-1">
                  {formError}
                </div>
              )}

              <div className="pt-4 border-t border-slate-100">
                <button 
                  type="submit" 
                  disabled={!userJsonUrl || submitting}
                  className={`w-full font-bold py-3 rounded-xl transition-colors flex items-center justify-center gap-2 ${
                    userJsonUrl && !submitting ? "bg-green-600 hover:bg-green-700 text-white shadow-lg shadow-green-200" : "bg-slate-200 text-slate-500 cursor-not-allowed"
                  }`}
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {submitting ? "Creating User..." : "Create User"}
                </button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* Assignment Modal */}
      {isAssignModalOpen && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <Card className="w-full max-w-md shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 rounded-t-xl">
              <div>
                <h2 className="font-bold text-slate-800">Assign Advisor</h2>
                <p className="text-xs text-slate-500">Linking farmer: {selectedUser.full_name}</p>
              </div>
              <button 
                onClick={() => setIsAssignModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-4 max-h-[400px] overflow-y-auto space-y-2">
              <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider block mb-2">Select an Advisor</label>
              
              {users.filter(u => u.role === 'advisor').length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-sm italic">
                  No advisors found. Add an advisor first.
                </div>
              ) : (
                users.filter(u => u.role === 'advisor').map(advisor => (
                  <button
                    key={advisor.id}
                    onClick={async () => {
                      setAssigning(true);
                      try {
                        const res = await fetch("/api/pm/users/assign", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            farmerId: selectedUser.id,
                            advisorId: advisor.id
                          })
                        });
                        if (!res.ok) throw new Error("Failed to assign");
                        setIsAssignModalOpen(false);
                        fetchUsers();
                      } catch (e: any) {
                        alert(e.message);
                      } finally {
                        setAssigning(false);
                      }
                    }}
                    disabled={assigning}
                    className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between group ${
                      selectedUser.advisor_id === advisor.id 
                        ? "border-green-500 bg-green-50 ring-1 ring-green-500" 
                        : "border-slate-100 hover:border-green-300 hover:bg-slate-50"
                    }`}
                  >
                    <div>
                      <div className="font-bold text-sm text-slate-800">{advisor.full_name}</div>
                      <div className="text-xs text-slate-500">{advisor.phone_number}</div>
                    </div>
                    {selectedUser.advisor_id === advisor.id && <CheckCircle2 className="w-5 h-5 text-green-600" />}
                    {selectedUser.advisor_id !== advisor.id && <div className="w-5 h-5 rounded-full border border-slate-200 group-hover:border-green-400" />}
                  </button>
                ))
              )}
            </div>

            <div className="p-4 border-t border-slate-50 flex justify-end">
              <button 
                onClick={() => setIsAssignModalOpen(false)}
                className="text-sm font-bold text-slate-500 hover:text-slate-800 px-4 py-2"
              >
                Cancel
              </button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}



