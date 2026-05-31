import React, { useState, useEffect, useRef } from 'react';
import { useAuthStore } from '../../store/authStore';
import { mockDb } from '../../services/mockDb';
import PageHeader from '../../components/ui/PageHeader';
import { toast } from 'react-hot-toast';
import { cn, getInitials } from '../../lib/utils';
import { 
  User, 
  MapPin, 
  Phone, 
  Sparkles, 
  CheckCircle2, 
  Save, 
  FileText, 
  Clipboard,
  ChevronRight,
  ChevronLeft
} from 'lucide-react';

export const StudentProfile = () => {
  const { user } = useAuthStore();
  const students = mockDb.getStudents();
  
  const studentFile = students.find(s => s.id === user.studentId) || students[0];

  // Completion calculation: personal, parents, documents filled
  const profileCompletion = 85; // %

  // Standard Profile fields editable state
  const [address, setAddress] = useState(studentFile.address || "15, Green Glen Layout, Bellandur, Bangalore");
  const [phone, setPhone] = useState(studentFile.parentContact || "+91 97711 00223");

  const [saving, setSaving] = useState(false);

  // DEMO PRE-ADMISSION MULTI-STEP FORM STATE
  const [formMode, setFormMode] = useState("Standard"); // "Standard" vs "AdmissionForm" vs "StatusTracker"
  const [formStep, setFormStep] = useState(1);

  const [admissionFields, setAdmissionFields] = useState({
    name: "", dob: "", gender: "Male", bloodGroup: "O+",
    parentName: "", motherName: "", phone: "", address: "",
    prevSchool: "", prevClass: "", prevScore: "",
    targetClass: "Class 8",
    agree: false
  });

  const autoSaveTimerRef = useRef(null);

  // Auto-Save draft to localStorage every 30s
  useEffect(() => {
    if (formMode === 'AdmissionForm') {
      const savedDraft = localStorage.getItem("em_admission_draft");
      if (savedDraft) {
        setAdmissionFields(JSON.parse(savedDraft));
      }

      autoSaveTimerRef.current = setInterval(() => {
        // Auto save to localStorage
        localStorage.setItem("em_admission_draft", JSON.stringify(admissionFields));
        toast.success("Draft saved automatically!", { id: 'autosave-toast', duration: 1500 });
      }, 30000); // 30 seconds
    }

    return () => {
      if (autoSaveTimerRef.current) clearInterval(autoSaveTimerRef.current);
    };
  }, [formMode, admissionFields]);

  const handleProfileSave = (e) => {
    e.preventDefault();
    setSaving(true);
    setTimeout(() => {
      // Persist changes
      const updated = students.map(s => {
        if (s.id === studentFile.id) {
          return {
            ...s,
            address,
            parentContact: phone
          };
        }
        return s;
      });
      mockDb.saveStudents(updated);
      setSaving(false);
      toast.success("Profile fields saved successfully!");
      mockDb.addLog(studentFile.name, "Modified Profile", "Updated contact details in portal");
    }, 800);
  };

  const handleSaveAndContinue = () => {
    localStorage.setItem("em_admission_draft", JSON.stringify(admissionFields));
    toast.success("Progress saved statefully! You can continue later.");
  };

  const handleStepSubmit = (e) => {
    e.preventDefault();
    if (formStep < 5) {
      setFormStep(prev => prev + 1);
      return;
    }

    if (!admissionFields.agree) {
      toast.error("Please agree to the declarations before submitting.");
      return;
    }

    // Submit Application
    const currentAdmissions = mockDb.getAdmissions();
    const newApp = {
      id: `adm-${Date.now()}`,
      schoolId: "greenvalley",
      name: admissionFields.name || "Aditya Verma",
      appliedClass: admissionFields.targetClass,
      date: new Date().toISOString().split('T')[0],
      documentsStatus: 50,
      reviewer: "Mrs. Anjali Mehta",
      status: "Under Review",
      dob: admissionFields.dob,
      gender: admissionFields.gender,
      bloodGroup: admissionFields.bloodGroup,
      parentName: admissionFields.parentName,
      parentContact: admissionFields.phone,
      motherName: admissionFields.motherName,
      address: admissionFields.address,
      previousSchool: admissionFields.prevSchool,
      previousClass: admissionFields.prevClass,
      previousPercentage: admissionFields.prevScore,
      interviewNotes: "Awaiting scheduler date.",
      documents: { tc: false, birthCert: true, photo: true, aadhar: false }
    };

    mockDb.saveAdmissions([...currentAdmissions, newApp]);
    localStorage.removeItem("em_admission_draft");
    toast.success("Admission Form submitted successfully!");
    setFormMode("StatusTracker");
  };

  return (
    <div className="space-y-6 page-transition w-full mx-auto pb-20 md:pb-6 select-none text-xs font-semibold text-text-secondary">
      
      {/* HEADER SECTION SWITCH */}
      <PageHeader
        title="Student Profile Desk"
        description="Verify personal details, check admission pipelines statuses, and update contact files."
        breadcrumbs={[{ label: "Student", path: "/student/dashboard" }, { label: "Profile", path: null }]}
      >
        <div className="flex bg-slate-100 p-0.5 rounded border select-none">
          <button
            onClick={() => setFormMode("Standard")}
            className={cn(
              "px-3 py-1.5 rounded transition-all focus:outline-none text-[10px] font-bold uppercase",
              formMode === 'Standard' ? "bg-white text-purple-600 shadow-sm" : "text-text-muted hover:text-text-primary"
            )}
          >
            My Card
          </button>
          <button
            onClick={() => setFormMode("AdmissionForm")}
            className={cn(
              "px-3 py-1.5 rounded transition-all focus:outline-none text-[10px] font-bold uppercase",
              formMode === 'AdmissionForm' || formMode === 'StatusTracker' ? "bg-white text-purple-600 shadow-sm" : "text-text-muted hover:text-text-primary"
            )}
          >
            Admission Sandbox
          </button>
        </div>
      </PageHeader>

      {/* VIEW A: STANDARD PROFILE CARD VIEWER */}
      {formMode === 'Standard' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
          
          {/* Left panel card details (40%) */}
          <div className="lg:col-span-4 bg-white border border-border rounded-radius p-6 shadow-card space-y-6 text-center">
            
            <div className="space-y-3 flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-purple-50 text-purple-600 border border-purple-200 flex items-center justify-center font-heading font-black text-lg">
                {getInitials(studentFile.name)}
              </div>
              <div>
                <h3 className="text-base font-heading font-bold text-text-primary leading-none">{studentFile.name}</h3>
                <p className="text-[10px] text-text-muted mt-2 font-mono uppercase tracking-widest leading-none">{studentFile.rollNo}</p>
              </div>
            </div>

            {/* Profile completion bar */}
            <div className="space-y-1.5 text-left border-t pt-4 font-bold text-text-muted text-[10px] uppercase">
              <div className="flex justify-between">
                <span>Profile Completion</span>
                <span>{profileCompletion}%</span>
              </div>
              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                <div className="bg-purple-600 h-1.5" style={{ width: `${profileCompletion}%` }} />
              </div>
            </div>

            {/* Details list */}
            <div className="border-t pt-4 text-left space-y-3 font-semibold text-text-secondary">
              <div className="flex items-center space-x-2.5">
                <User size={14} className="text-purple-600" />
                <span>Division: <span className="font-bold text-text-primary">{studentFile.class} - {studentFile.section}</span></span>
              </div>
              <div className="flex items-center space-x-2.5">
                <Phone size={14} className="text-purple-600" />
                <span>Parent Mobile: <span className="font-bold text-text-primary">{studentFile.parentContact}</span></span>
              </div>
              <div className="flex items-center space-x-2.5">
                <MapPin size={14} className="text-purple-600" />
                <span className="truncate">Address: <span className="font-bold text-text-primary truncate">{studentFile.address}</span></span>
              </div>
            </div>

          </div>

          {/* Right Profile Fields Editor Form (60%) */}
          <div className="lg:col-span-8 bg-white border border-border rounded-radius p-6 shadow-card space-y-6">
            <h3 className="text-sm font-heading font-bold text-text-primary border-b pb-2 uppercase tracking-wider">Update Personal Profile</h3>

            <form onSubmit={handleProfileSave} className="space-y-4">
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-bold text-text-muted uppercase">Student full name</label>
                  <input
                    type="text"
                    readOnly
                    value={studentFile.name}
                    className="w-full bg-slate-100 border rounded p-2.5 font-bold text-text-muted cursor-not-allowed"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-bold text-text-muted uppercase">Primary Sign-In Username</label>
                  <input
                    type="text"
                    readOnly
                    value="student@greenvalley.in"
                    className="w-full bg-slate-100 border rounded p-2.5 font-mono text-text-muted cursor-not-allowed"
                  />
                </div>
              </div>

              {/* Editable: Phone */}
              <div className="space-y-1.5">
                <label className="text-[9px] font-bold text-text-muted uppercase">Parent Contact Phone *</label>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-slate-50 border rounded p-2.5 font-bold text-text-primary focus:outline-none focus:border-purple-600"
                />
              </div>

              {/* Editable: Address */}
              <div className="space-y-1.5">
                <label className="text-[9px] font-bold text-text-muted uppercase">Residential Address *</label>
                <textarea
                  required
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-slate-50 border rounded p-2.5 font-bold text-text-primary focus:outline-none focus:border-purple-600 leading-relaxed"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="btn-accent bg-purple-600 hover:bg-purple-700 text-white font-semibold flex items-center justify-center space-x-1.5 py-2.5 w-max"
              >
                <Save size={14} />
                <span>Save Profile Changes</span>
              </button>

            </form>
          </div>

        </div>
      )}

      {/* VIEW B: MULTI-STEP PRE-ADMISSION ONLINE FORM SANDBOX */}
      {formMode === 'AdmissionForm' && (
        <div className="bg-white border border-border rounded-radius p-6 shadow-card space-y-6 max-w-xl mx-auto page-transition animate-fade-in">
          
          {/* Progress bar at top */}
          <div className="space-y-2 select-none">
            <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider text-purple-600">
              <span>Online Admission Portal</span>
              <span>Step {formStep} of 5</span>
            </div>
            
            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden flex space-x-0.5">
              {Array.from({ length: 5 }).map((_, stepIdx) => (
                <div 
                  key={stepIdx} 
                  className={cn(
                    "flex-1 h-1.5 first:rounded-l-full last:rounded-r-full transition-all duration-300",
                    stepIdx + 1 <= formStep ? "bg-purple-600" : "bg-slate-200"
                  )} 
                />
              ))}
            </div>
          </div>

          <form onSubmit={handleStepSubmit} className="space-y-5 text-xs font-semibold select-none">
            
            {/* STEP 1: PERSONAL DETAILS */}
            {formStep === 1 && (
              <div className="space-y-4 animate-fade-in">
                <h3 className="text-sm font-heading font-black text-text-primary border-b pb-1">Step 1: Personal Details</h3>
                
                <div className="space-y-1.5">
                  <label className="text-[9px] uppercase text-text-muted">Full Applicant Name *</label>
                  <input
                    type="text"
                    required
                    value={admissionFields.name}
                    onChange={(e) => setAdmissionFields(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g. Aditya Verma"
                    className="w-full bg-slate-50 border rounded p-2.5 focus:outline-none focus:border-purple-600"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[9px] uppercase text-text-muted">Date of Birth *</label>
                    <input
                      type="date"
                      required
                      value={admissionFields.dob}
                      onChange={(e) => setAdmissionFields(prev => ({ ...prev, dob: e.target.value }))}
                      className="w-full bg-slate-50 border rounded p-2.5 focus:outline-none focus:border-purple-600 font-mono"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] uppercase text-text-muted">Gender</label>
                    <select
                      value={admissionFields.gender}
                      onChange={(e) => setAdmissionFields(prev => ({ ...prev, gender: e.target.value }))}
                      className="w-full bg-slate-50 border rounded p-2.5 focus:outline-none"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] uppercase text-text-muted">Blood Group</label>
                  <select
                    value={admissionFields.bloodGroup}
                    onChange={(e) => setAdmissionFields(prev => ({ ...prev, bloodGroup: e.target.value }))}
                    className="w-full bg-slate-50 border rounded p-2.5 focus:outline-none"
                  >
                    {["A+", "B+", "O+", "AB+", "A-", "B-", "O-", "AB-"].map(bg => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {/* STEP 2: CONTACT & ADDRESS */}
            {formStep === 2 && (
              <div className="space-y-4 animate-fade-in">
                <h3 className="text-sm font-heading font-black text-text-primary border-b pb-1">Step 2: Contact & Address</h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[9px] uppercase text-text-muted">Father Name *</label>
                    <input
                      type="text"
                      required
                      value={admissionFields.parentName}
                      onChange={(e) => setAdmissionFields(prev => ({ ...prev, parentName: e.target.value }))}
                      placeholder="e.g. Sanjay Verma"
                      className="w-full bg-slate-50 border rounded p-2.5 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] uppercase text-text-muted">Mother Name</label>
                    <input
                      type="text"
                      value={admissionFields.motherName}
                      onChange={(e) => setAdmissionFields(prev => ({ ...prev, motherName: e.target.value }))}
                      placeholder="e.g. Ritu Verma"
                      className="w-full bg-slate-50 border rounded p-2.5 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] uppercase text-text-muted">Mobile Number *</label>
                  <input
                    type="text"
                    required
                    value={admissionFields.phone}
                    onChange={(e) => setAdmissionFields(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="+91 98765 00000"
                    className="w-full bg-slate-50 border rounded p-2.5 focus:outline-none font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] uppercase text-text-muted">Residential Address *</label>
                  <textarea
                    required
                    rows={3}
                    value={admissionFields.address}
                    onChange={(e) => setAdmissionFields(prev => ({ ...prev, address: e.target.value }))}
                    placeholder="Residential address details..."
                    className="w-full bg-slate-50 border rounded p-2.5 focus:outline-none leading-relaxed"
                  />
                </div>
              </div>
            )}

            {/* STEP 3: ACADEMIC HISTORY */}
            {formStep === 3 && (
              <div className="space-y-4 animate-fade-in">
                <h3 className="text-sm font-heading font-black text-text-primary border-b pb-1">Step 3: Academic Background</h3>
                
                <div className="space-y-1.5">
                  <label className="text-[9px] uppercase text-text-muted">Previous School Name</label>
                  <input
                    type="text"
                    value={admissionFields.prevSchool}
                    onChange={(e) => setAdmissionFields(prev => ({ ...prev, prevSchool: e.target.value }))}
                    placeholder="e.g. Modern School, Mumbai"
                    className="w-full bg-slate-50 border rounded p-2.5 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[9px] uppercase text-text-muted">Last Class Completed</label>
                    <input
                      type="text"
                      value={admissionFields.prevClass}
                      onChange={(e) => setAdmissionFields(prev => ({ ...prev, prevClass: e.target.value }))}
                      placeholder="e.g. Class 7"
                      className="w-full bg-slate-50 border rounded p-2.5 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] uppercase text-text-muted">Score / Percentage achieved</label>
                    <input
                      type="text"
                      value={admissionFields.prevScore}
                      onChange={(e) => setAdmissionFields(prev => ({ ...prev, prevScore: e.target.value }))}
                      placeholder="e.g. 89.5%"
                      className="w-full bg-slate-50 border rounded p-2.5 focus:outline-none font-mono"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4: CLASS SELECTION */}
            {formStep === 4 && (
              <div className="space-y-4 animate-fade-in">
                <h3 className="text-sm font-heading font-black text-text-primary border-b pb-1">Step 4: Course / Class Selection</h3>
                
                <div className="space-y-1.5">
                  <label className="text-[9px] uppercase text-text-muted">Target Class *</label>
                  <select
                    value={admissionFields.targetClass}
                    onChange={(e) => setAdmissionFields(prev => ({ ...prev, targetClass: e.target.value }))}
                    className="w-full bg-slate-50 border rounded p-2.5 focus:outline-none"
                  >
                    <option value="Class 8">Class 8</option>
                    <option value="Class 9">Class 9</option>
                    <option value="Class 10">Class 10</option>
                  </select>
                </div>
              </div>
            )}

            {/* STEP 5: DECLARATIONS */}
            {formStep === 5 && (
              <div className="space-y-4 animate-fade-in">
                <h3 className="text-sm font-heading font-black text-text-primary border-b pb-1">Step 5: Declaration & Submit</h3>
                
                <div className="p-4 border rounded bg-slate-50 font-normal leading-relaxed text-text-secondary italic">
                  "I hereby declare that the details furnished above are true and correct to the best of my knowledge. I understand that any false declaration will immediately void my enrollment file."
                </div>

                <div className="flex items-start space-x-2">
                  <input
                    type="checkbox"
                    id="agreeCheck"
                    required
                    checked={admissionFields.agree}
                    onChange={(e) => setAdmissionFields(prev => ({ ...prev, agree: e.target.checked }))}
                    className="rounded text-purple-600 focus:ring-purple-500 h-4 w-4 mt-0.5"
                  />
                  <label htmlFor="agreeCheck" className="text-[11px] leading-tight text-text-primary">I agree to the declarations stated above.</label>
                </div>
              </div>
            )}

            {/* Navigation buttons */}
            <div className="flex items-center justify-between border-t pt-4 select-none">
              <button
                type="button"
                disabled={formStep === 1}
                onClick={() => setFormStep(prev => prev - 1)}
                className="btn-secondary py-1.5 px-3 flex items-center space-x-1 disabled:opacity-40"
              >
                <ChevronLeft size={14} />
                <span>Back</span>
              </button>

              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={handleSaveAndContinue}
                  className="px-3 py-2 bg-slate-100 hover:bg-slate-200 border rounded text-[11px] font-bold text-text-secondary focus:outline-none"
                >
                  Save Draft
                </button>
                <button
                  type="submit"
                  className="btn-primary py-1.5 px-3.5 bg-purple-600 hover:bg-purple-700 text-white flex items-center space-x-1"
                >
                  <span>{formStep === 5 ? 'Submit Application' : 'Continue'}</span>
                  {formStep < 5 && <ChevronRight size={14} />}
                </button>
              </div>
            </div>

          </form>
        </div>
      )}

      {/* VIEW C: STATUS TRACKER FLOW */}
      {formMode === 'StatusTracker' && (
        <div className="bg-white border border-border rounded-radius p-8 shadow-card space-y-6 max-w-sm mx-auto text-center page-transition animate-fade-in select-none">
          <div className="mx-auto w-12 h-12 bg-purple-50 text-purple-600 rounded-full flex items-center justify-center animate-pulse-subtle border border-purple-100">
            <Clipboard size={22} />
          </div>

          <div className="space-y-1">
            <h3 className="text-sm font-heading font-black text-text-primary">Pipeline Status Tracker</h3>
            <p className="text-[10px] text-text-secondary leading-normal">Track latest admissions updates logged.</p>
          </div>

          {/* Flow vertical checklist */}
          <div className="space-y-4 text-left pt-2 font-semibold text-text-secondary text-xs">
            <div className="flex items-start space-x-3.5">
              <div className="p-1 bg-purple-100 border text-purple-600 rounded-full"><CheckCircle2 size={13} /></div>
              <div>
                <p className="font-bold text-text-primary leading-none">Application Submitted</p>
                <p className="text-[9px] text-text-muted mt-1 leading-none font-medium">Logged on date: Just now</p>
              </div>
            </div>

            <div className="flex items-start space-x-3.5">
              <div className="p-1 bg-amber-50 border border-amber-100 text-accent rounded-full animate-pulse"><CheckCircle2 size={13} /></div>
              <div>
                <p className="font-bold text-text-primary leading-none">Under Review</p>
                <p className="text-[9px] text-text-muted mt-1 leading-none font-medium">Class Teacher checking files</p>
              </div>
            </div>

            <div className="flex items-start space-x-3.5 opacity-40">
              <div className="p-1 bg-slate-100 border text-text-muted rounded-full"><CheckCircle2 size={13} /></div>
              <div>
                <p className="font-bold text-text-primary leading-none">Approved & credentials generated</p>
                <p className="text-[9px] text-text-muted mt-1 leading-none font-medium">Portal access codes issued</p>
              </div>
            </div>
          </div>

          <button
            onClick={() => setFormMode("Standard")}
            className="w-full btn-secondary py-2.5 text-xs font-bold"
          >
            Acknowledge & Close Tracker
          </button>
        </div>
      )}

    </div>
  );
};

export default StudentProfile;
