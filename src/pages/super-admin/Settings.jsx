import React, { useState } from 'react';
import { Settings, ShieldAlert, Cpu, Database, Save, Key } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import { toast } from 'react-hot-toast';
import { useAuthStore } from '../../store/authStore';

export const SuperAdminSettings = () => {
  const { user, updateUserProfile } = useAuthStore();
  const [profileName, setProfileName] = useState(user?.name || "Super Administrator");
  const [emailNotify, setEmailNotify] = useState(true);
  const [mfaEnabled, setMfaEnabled] = useState(false);

  const handleProfileSave = (e) => {
    e.preventDefault();
    updateUserProfile({ name: profileName });
    toast.success("Super Admin Profile updated successfully.");
  };

  const handleSystemSave = (e) => {
    e.preventDefault();
    toast.success("Global System configs committed.");
  };

  return (
    <div className="space-y-6 page-transition">
      <PageHeader
        title="Console Settings"
        description="Configure super-administrator profiles, toggle central authentication checks, and inspect server cluster health diagnostics."
        breadcrumbs={[{ label: "Super Admin", path: "/super-admin/dashboard" }, { label: "Settings", path: null }]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 select-none">
        
        {/* Left Column: Profile and Security (70%) */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* PROFILE CARD */}
          <div className="bg-white border border-border rounded-radius p-6 shadow-card space-y-5">
            <h3 className="text-sm font-heading font-bold text-text-primary border-b pb-2">Administrative Profile</h3>
            
            <form onSubmit={handleProfileSave} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold">
              <div className="space-y-1.5">
                <label className="text-text-secondary uppercase">Full Operator Name</label>
                <input
                  type="text"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border rounded focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-text-secondary uppercase">Primary Sign-In Username</label>
                <input
                  type="text"
                  readOnly
                  value={user?.email || "superadmin@edumanage.in"}
                  className="w-full text-xs px-3.5 py-2.5 bg-slate-100 border text-text-muted cursor-not-allowed focus:outline-none font-mono"
                />
              </div>

              <button
                type="submit"
                className="btn-primary py-2 px-4 text-xs font-semibold flex items-center justify-center space-x-1.5 md:col-span-2 w-max self-end mt-2"
              >
                <Save size={14} />
                <span>Save Profile Details</span>
              </button>
            </form>
          </div>

          {/* GLOBAL SYSTEM PREFERENCES */}
          <div className="bg-white border border-border rounded-radius p-6 shadow-card space-y-5">
            <h3 className="text-sm font-heading font-bold text-text-primary border-b pb-2">Central Security & Auth</h3>
            
            <form onSubmit={handleSystemSave} className="space-y-4 text-xs font-semibold text-text-secondary">
              <div className="flex items-center justify-between p-3.5 border rounded">
                <div className="space-y-0.5">
                  <h4 className="text-xs font-bold text-text-primary font-heading">Multi-Factor Authentication (MFA)</h4>
                  <p className="text-[10px] text-text-secondary font-normal">Forces TOTP authenticator scans during administrative sign-ins.</p>
                </div>
                <input
                  type="checkbox"
                  checked={mfaEnabled}
                  onChange={(e) => setMfaEnabled(e.target.checked)}
                  className="rounded text-primary h-4 w-4"
                />
              </div>

              <div className="flex items-center justify-between p-3.5 border rounded">
                <div className="space-y-0.5">
                  <h4 className="text-xs font-bold text-text-primary font-heading">Daily Signups Digest Reports</h4>
                  <p className="text-[10px] text-text-secondary font-normal">Receive consolidated diagnostic activity logs on primary email.</p>
                </div>
                <input
                  type="checkbox"
                  checked={emailNotify}
                  onChange={(e) => setEmailNotify(e.target.checked)}
                  className="rounded text-primary h-4 w-4"
                />
              </div>

              <button
                type="submit"
                className="btn-primary py-2 px-4 text-xs font-semibold flex items-center justify-center space-x-1.5 w-max"
              >
                <Save size={14} />
                <span>Apply Central Preferences</span>
              </button>
            </form>
          </div>

        </div>

        {/* Right Column: Platform Status (30%) */}
        <div className="lg:col-span-4 bg-white border border-border rounded-radius p-6 shadow-card space-y-5">
          <h3 className="text-sm font-heading font-bold text-text-primary border-b pb-2">Platform Diagnostics</h3>
          
          <div className="space-y-4 text-xs font-semibold">
            {/* Cluster details */}
            <div className="flex items-center space-x-3 p-3 border border-emerald-100 bg-emerald-50/20 text-success rounded">
              <Cpu size={18} />
              <div>
                <p className="font-bold text-text-primary">Server Clusters: Healthy</p>
                <p className="text-[9px] text-text-muted font-normal mt-0.5">Node AP-SOUTH-1A &bull; CPU Load: 12%</p>
              </div>
            </div>

            {/* DB details */}
            <div className="flex items-center space-x-3 p-3 border border-emerald-100 bg-emerald-50/20 text-success rounded">
              <Database size={18} />
              <div>
                <p className="font-bold text-text-primary">Redis Cache & DB: Synchronized</p>
                <p className="text-[9px] text-text-muted font-normal mt-0.5">Mock DB Persisted in Local Storage Storage</p>
              </div>
            </div>

            {/* License details */}
            <div className="p-3 bg-slate-50 border rounded-radius-sm text-[10px] leading-normal text-text-secondary space-y-2">
              <h4 className="font-bold text-text-primary uppercase tracking-wider text-[9px]">License Agreement</h4>
              <p>Platform running under an **Unlimited Enterprise License**. Standard diagnostic monitoring hooks are fully active and broadcasting alerts.</p>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};

export default SuperAdminSettings;
