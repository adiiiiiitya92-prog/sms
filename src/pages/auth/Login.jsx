import React, { useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ShieldAlert, Loader2, Sparkles, HelpCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';

export const Login = () => {
  const { login, error: authError, clearError } = useAuthStore();
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotSending, setForgotSending] = useState(false);

  // Simple, direct validation states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [validationError, setValidationError] = useState("");

  const demoAccounts = [
    { label: "Super Admin", email: "superadmin@edumanage.in", pass: "Demo@123" },
    { label: "School Admin", email: "admin@greenvalley.in", pass: "Demo@123" },
    { label: "Teacher", email: "teacher@greenvalley.in", pass: "Demo@123" },
    { label: "Student", email: "student@greenvalley.in", pass: "Demo@123" },
  ];

  const handleQuickLogin = (demo) => {
    clearError();
    setEmail(demo.email);
    setPassword(demo.pass);
    setValidationError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError("");
    clearError();

    if (!email) {
      setValidationError("Email address is required.");
      return;
    }
    if (!password) {
      setValidationError("Password is required.");
      return;
    }

    setLoading(true);
    const successUser = await login(email, password);
    setLoading(false);

    if (successUser) {
      toast.success(`Welcome back, ${successUser.name}!`);
      // Redirect based on role
      const redirects = {
        'super-admin': '/super-admin/dashboard',
        'admin': '/admin/dashboard',
        'teacher': '/teacher/dashboard',
        'student': '/student/dashboard',
      };
      navigate(redirects[successUser.role] || '/');
    } else {
      toast.error("Authentication failed. Please verify credentials.");
    }
  };

  const handleForgotPassword = (e) => {
    e.preventDefault();
    if (!forgotEmail) {
      toast.error("Please enter your registered email address.");
      return;
    }
    setForgotSending(true);
    setTimeout(() => {
      setForgotSending(false);
      setForgotOpen(false);
      setForgotEmail("");
      toast.success("Password reset instructions sent to your email!");
    }, 1200);
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 select-none bg-bg-base">
      
      {/* LEFT COLUMN: BRANDING (Visible only on lg sizes) */}
      <div className="hidden lg:flex lg:col-span-7 bg-primary relative overflow-hidden flex-col justify-between p-12 text-white">
        {/* Background Image & Overlays */}
        <div 
          className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-60 mix-blend-overlay"
          style={{ backgroundImage: "url('/login_bg_kids.png')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/80 to-transparent z-0" />
        <div className="absolute -bottom-36 -left-36 w-96 h-96 bg-accent/20 rounded-full blur-3xl z-0" />

        {/* Branding header */}
        <div className="flex items-center space-x-3 z-10">
          <div className="w-9 h-9 bg-accent rounded-radius flex items-center justify-center text-primary font-heading font-black text-xl">
            E
          </div>
          <span className="font-heading text-xl font-bold tracking-tight text-white">EduManage</span>
        </div>

        {/* Dynamic center card message */}
        <div className="space-y-6 max-w-lg my-auto z-10 animate-fade-in-up">
          <div className="inline-flex items-center space-x-2 px-3 py-1 bg-white/10 rounded-full border border-white/10 text-accent text-xs font-semibold">
            <Sparkles size={13} />
            <span>EduManage Unified ERP System</span>
          </div>
          
          <h1 className="text-4xl xl:text-5xl font-heading font-black text-white leading-[115%] tracking-tight">
            Empowering institutions, inspiring future leaders.
          </h1>
          
          <p className="text-sm xl:text-base text-slate-300 font-medium leading-relaxed">
            Manage student files, track academic attendances, log invoicing Ledgers, and broadcast priority notifications all within a high fidelity layout.
          </p>
        </div>

        {/* Footer */}
        <div className="text-xs text-slate-400 font-semibold z-10">
          &copy; 2026 EduManage Inc. All rights reserved.
        </div>
      </div>

      {/* RIGHT COLUMN: LOGIN FORM PANEL */}
      <div className="col-span-1 lg:col-span-5 flex flex-col justify-center px-6 sm:px-12 xl:px-16 py-12 bg-white relative">
        
        {/* Mobile Header Branding */}
        <div className="flex lg:hidden items-center space-x-3 mb-10">
          <div className="w-8 h-8 bg-accent rounded-radius flex items-center justify-center text-primary font-heading font-black text-lg">
            E
          </div>
          <span className="font-heading text-lg font-bold tracking-tight text-primary">EduManage</span>
        </div>

        <div className="space-y-7 max-w-sm w-full mx-auto animate-fade-in-up">
          
          {/* Header */}
          <div className="space-y-2">
            <h2 className="text-2xl font-heading font-bold text-text-primary">Sign In</h2>
            <p className="text-xs text-text-secondary">Enter institutional credentials to access your console.</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-text-secondary uppercase tracking-wider">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); if (validationError) setValidationError(""); }}
                placeholder="yourname@institution.com"
                className="w-full text-sm px-3.5 py-2.5 bg-slate-50 border border-border rounded-radius-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
              />
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-text-secondary uppercase tracking-wider">Password</label>
                <button
                  type="button"
                  onClick={() => setForgotOpen(true)}
                  className="text-xs text-primary hover:text-primary-light font-bold focus:outline-none"
                >
                  Forgot password?
                </button>
              </div>
              
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); if (validationError) setValidationError(""); }}
                  placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                  className="w-full text-sm px-3.5 py-2.5 bg-slate-50 border border-border rounded-radius-sm pr-10 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                />
                
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-text-muted hover:text-text-primary transition-colors focus:outline-none"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Validation & Auth Errors */}
            {(validationError || authError) && (
              <div className="p-3 bg-red-50 border border-red-100 rounded-radius-sm flex items-start space-x-2 text-danger">
                <ShieldAlert size={16} className="mt-0.5 flex-shrink-0" />
                <span className="text-xs font-medium">{validationError || authError}</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary hover:bg-primary-light text-white py-3 rounded-radius-sm text-sm font-semibold transition-all active:scale-95 flex items-center justify-center disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin mr-2" />
                  <span>Verifying account...</span>
                </>
              ) : (
                <span>Access Console</span>
              )}
            </button>

          </form>

          {/* Demo Credentials Card */}
          <div className="border border-border rounded-radius p-4 bg-slate-50 space-y-3">
            <div className="flex items-center space-x-2 text-primary font-bold text-xs font-heading">
              <HelpCircle size={14} className="text-accent" />
              <span>Subtle Demo Access</span>
            </div>
            
            <div className="grid grid-cols-2 gap-2 text-[10px] font-semibold text-text-secondary select-none">
              {demoAccounts.map((demo, idx) => (
                <button
                  key={idx}
                  onClick={() => handleQuickLogin(demo)}
                  className="p-2 border border-border bg-white rounded-radius-sm hover:border-primary hover:text-primary transition-all text-left space-y-0.5 active:scale-97"
                >
                  <p className="font-bold text-text-primary">{demo.label}</p>
                  <p className="truncate">{demo.email}</p>
                </button>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* Forgot Password Modal */}
      {forgotOpen && (
        <div className="fixed inset-0 z-50 flex h-dvh items-start justify-center overflow-y-auto overscroll-contain p-4 py-6">
          <div 
            onClick={() => setForgotOpen(false)}
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm animate-fade-in" 
          />

          <div className="relative bg-white w-full max-w-sm rounded-radius border border-border p-6 shadow-hover animate-modal-in z-10 space-y-4">
            <div className="space-y-1">
              <h3 className="text-sm font-heading font-bold text-text-primary">Reset Password</h3>
              <p className="text-xs text-text-secondary">Enter registered email. We will email instructions to reset password.</p>
            </div>

            <form onSubmit={handleForgotPassword} className="space-y-4">
              <input
                type="email"
                required
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                placeholder="yourname@institution.com"
                className="w-full text-sm px-3.5 py-2 bg-slate-50 border border-border rounded-radius-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
              />

              <div className="flex items-center justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setForgotOpen(false)}
                  className="btn-secondary py-1.5 px-3 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={forgotSending}
                  className="btn-primary py-1.5 px-3 text-xs flex items-center space-x-1.5 disabled:opacity-50"
                >
                  {forgotSending ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : null}
                  <span>Send Instructions</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Login;
