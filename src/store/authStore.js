import { create } from 'zustand';
import { mockDb } from '../services/mockDb';

const DEMO_CREDENTIALS = {
  "superadmin@edumanage.in": { role: "super-admin", name: "Super Administrator", schoolId: "global" },
  "admin@greenvalley.in": { role: "admin", name: "Vikram Malhotra", schoolId: "greenvalley" },
  "teacher@greenvalley.in": { role: "teacher", name: "Mrs. Anjali Mehta", schoolId: "greenvalley" },
  "student@greenvalley.in": { role: "student", name: "Aditya Verma", schoolId: "greenvalley", studentId: "stud-1" },
};

export const useAuthStore = create((set, get) => ({
  user: JSON.parse(localStorage.getItem("em_auth_user")) || null,
  isAuthenticated: !!localStorage.getItem("em_auth_user"),
  isLoading: false,
  error: null,

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 600));

    const emailKey = email.trim().toLowerCase();
    const cred = DEMO_CREDENTIALS[emailKey];

    if (cred && password === "Demo@123") {
      const sessionUser = {
        email: emailKey,
        role: cred.role,
        name: cred.name,
        schoolId: cred.schoolId,
        studentId: cred.studentId || null,
      };

      // Check if school is suspended or subscription is expired (for non-super-admins)
      if (cred.role !== "super-admin") {
        const schools = mockDb.getSchools();
        const school = schools.find((s) => s.id === cred.schoolId);
        if (school) {
          const isExpired = school.subscriptionEnd && new Date() > new Date(school.subscriptionEnd);
          if (school.status === "Suspended" || isExpired) {
            const errorMsg = school.status === "Suspended"
              ? "School Access Suspended. Contact Admin."
              : `School Subscription Expired on ${school.subscriptionEnd}. Contact Admin for renewal.`;
            set({ isLoading: false, error: errorMsg });
            return false;
          }
        }
      }

      localStorage.setItem("em_auth_user", JSON.stringify(sessionUser));
      set({ user: sessionUser, isAuthenticated: true, isLoading: false, error: null });
      mockDb.addLog(sessionUser.name, "User Logged In", `Logged in under role: ${sessionUser.role}`, sessionUser.schoolId);
      return sessionUser;
    } else {
      set({ isLoading: false, error: "Invalid email or password credentials." });
      return false;
    }
  },

  logout: () => {
    const user = get().user;
    if (user) {
      mockDb.addLog(user.name, "User Logged Out", "Logged out from session", user.schoolId);
    }
    localStorage.removeItem("em_auth_user");
    set({ user: null, isAuthenticated: false, error: null });
  },

  clearError: () => set({ error: null }),
  
  updateUserProfile: (updatedFields) => {
    const user = get().user;
    if (!user) return;
    const updatedUser = { ...user, ...updatedFields };
    localStorage.setItem("em_auth_user", JSON.stringify(updatedUser));
    set({ user: updatedUser });
  }
}));
