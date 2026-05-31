import { create } from 'zustand';
import { mockDb } from '../services/mockDb';

export const useSchoolStore = create((set, get) => ({
  activeSchoolId: "greenvalley",
  schools: mockDb.getSchools(),
  schedules: mockDb.getMaintenance(),
  plans: mockDb.getPlans(),

  refreshSchools: () => {
    const updated = mockDb.getSchools();
    set({ schools: updated });
  },

  refreshPlans: () => {
    const updated = mockDb.getPlans();
    set({ plans: updated });
  },

  refreshSchedules: () => {
    const updated = mockDb.getMaintenance();
    set({ schedules: updated });
  },

  setActiveSchool: (schoolId) => {
    set({ activeSchoolId: schoolId });
  },

  isServiceSuspended: (schoolId) => {
    const schools = get().schools;
    const school = schools.find((s) => s.id === schoolId);
    if (!school) return false;
    if (school.status === "Suspended") return true;
    if (school.subscriptionEnd) {
      const today = new Date();
      const end = new Date(school.subscriptionEnd);
      return today > end;
    }
    return false;
  },

  addPlan: (planData) => {
    const plans = get().plans;
    const newPlan = {
      id: planData.name.toLowerCase().replace(/\s+/g, '-'),
      ...planData
    };
    const updated = [...plans, newPlan];
    mockDb.savePlans(updated);
    set({ plans: updated });
    mockDb.addLog("Super Admin", "Created Plan Template", `Created plan template: ${planData.name}`);
  },

  updatePlan: (planId, planData) => {
    const plans = get().plans;
    const updated = plans.map(p => p.id === planId ? { ...p, ...planData } : p);
    mockDb.savePlans(updated);
    set({ plans: updated });
    mockDb.addLog("Super Admin", "Updated Plan Template", `Updated plan template: ${planData.name}`);
  },

  deletePlan: (planId) => {
    const plans = get().plans;
    const plan = plans.find(p => p.id === planId);
    const updated = plans.filter(p => p.id !== planId);
    mockDb.savePlans(updated);
    set({ plans: updated });
    if (plan) {
      mockDb.addLog("Super Admin", "Deleted Plan Template", `Deleted plan template: ${plan.name}`);
    }
  },

  renewSubscription: (schoolId, planId, start, end) => {
    const schools = get().schools;
    const plans = get().plans;
    const plan = plans.find(p => p.id === planId) || plans.find(p => p.name === planId);
    const planName = plan ? plan.name : planId;
    const maxStudents = plan ? plan.maxStudents : 300;
    const modules = plan ? plan.modules : {};

    const updatedSchools = schools.map(s => {
      if (s.id === schoolId) {
        return {
          ...s,
          plan: planName,
          maxStudents: maxStudents,
          subscriptionStart: start,
          subscriptionEnd: end,
          status: s.status === 'Suspended' ? 'Suspended' : 'Active',
          ...(plan ? { modules: { ...s.modules, ...modules } } : {})
        };
      }
      return s;
    });

    mockDb.saveSchools(updatedSchools);
    set({ schools: updatedSchools });
    mockDb.addLog("Super Admin", "Renewed School Subscription", `Renewed subscription for school: ${schoolId} to plan: ${planName} until ${end}`, schoolId);
  },

  isModuleEnabled: (schoolId, moduleName) => {
    const schools = get().schools;
    const school = schools.find((s) => s.id === schoolId);
    if (!school) return false;
    // Normalize module key
    const moduleKey = moduleName.charAt(0).toLowerCase() + moduleName.slice(1).replace(/\s+/g, '');
    return school.modules ? !!school.modules[moduleKey] : true;
  },

  toggleModule: (schoolId, moduleName, enabled) => {
    const schools = get().schools;
    const updatedSchools = schools.map((s) => {
      if (s.id === schoolId) {
        const moduleKey = moduleName.charAt(0).toLowerCase() + moduleName.slice(1).replace(/\s+/g, '');
        return {
          ...s,
          modules: {
            ...s.modules,
            [moduleKey]: enabled
          }
        };
      }
      return s;
    });

    mockDb.saveSchools(updatedSchools);
    set({ schools: updatedSchools });
    mockDb.addLog("Super Admin", `Toggled Service Module`, `${moduleName} toggled to ${enabled ? 'Enabled' : 'Disabled'} for school: ${schoolId}`, schoolId);
  },

  suspendSchool: (schoolId, reason) => {
    const schools = get().schools;
    const updatedSchools = schools.map((s) => {
      if (s.id === schoolId) {
        return { ...s, status: "Suspended" };
      }
      return s;
    });

    mockDb.saveSchools(updatedSchools);
    set({ schools: updatedSchools });
    mockDb.addLog("Super Admin", "School Suspended", `Suspension active for school: ${schoolId}. Reason: ${reason}`, schoolId);
  },

  resumeSchool: (schoolId) => {
    const schools = get().schools;
    const updatedSchools = schools.map((s) => {
      if (s.id === schoolId) {
        return { ...s, status: "Active" };
      }
      return s;
    });

    mockDb.saveSchools(updatedSchools);
    set({ schools: updatedSchools });
    mockDb.addLog("Super Admin", "School Activated", `Suspension revoked for school: ${schoolId}`, schoolId);
  },

  addMaintenanceSchedule: (scheduleData) => {
    const schedules = get().schedules;
    const newSchedule = {
      id: `sched-${Date.now()}`,
      ...scheduleData,
      status: "Scheduled"
    };

    const updated = [...schedules, newSchedule];
    mockDb.saveMaintenance(updated);
    set({ schedules: updated });
    mockDb.addLog("Super Admin", "Added Maintenance Schedule", `Scheduled downtime for ${scheduleData.module} in school ${scheduleData.schoolId}`, scheduleData.schoolId);
  },

  cancelMaintenanceSchedule: (scheduleId) => {
    const schedules = get().schedules;
    const schedule = schedules.find(s => s.id === scheduleId);
    const updated = schedules.filter(s => s.id !== scheduleId);
    mockDb.saveMaintenance(updated);
    set({ schedules: updated });
    if (schedule) {
      mockDb.addLog("Super Admin", "Cancelled Maintenance Schedule", `Cancelled downtime for ${schedule.module} in school ${schedule.schoolId}`, schedule.schoolId);
    }
  }
}));
