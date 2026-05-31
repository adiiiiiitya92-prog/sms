// Mock Database for EduManage School Management System
// Implements localStorage persistence for seamless CRUD and demo functionality.

const DEFAULT_SCHOOLS = [
  {
    id: "greenvalley",
    name: "Green Valley Public School",
    code: "GVPS-108",
    city: "Bangalore",
    state: "Karnataka",
    address: "12, Outer Ring Road, HSR Layout",
    pin: "560102",
    adminName: "Vikram Malhotra",
    adminEmail: "admin@greenvalley.in",
    adminPhone: "+91 98765 43210",
    plan: "Premium",
    status: "Active",
    studentsCount: 248,
    createdDate: "2024-05-15",
    maxStudents: 500,
    academicYearStart: "June",
    subscriptionStart: "2026-05-01",
    subscriptionEnd: "2026-06-30",
    modules: {
      admissions: true,
      fees: true,
      attendance: true,
      results: true,
      notifications: true,
      courseRegistration: true,
      admitCards: true,
    }
  },
  {
    id: "delhipublic",
    name: "Delhi Elite Academy",
    code: "DEA-209",
    city: "New Delhi",
    state: "Delhi",
    address: "Sector 4, Dwarka",
    pin: "110075",
    adminName: "Dr. Rajesh Khanna",
    adminEmail: "admin@delhielite.edu.in",
    adminPhone: "+91 91234 56789",
    plan: "Standard",
    status: "Active",
    studentsCount: 154,
    createdDate: "2024-08-10",
    maxStudents: 300,
    academicYearStart: "April",
    subscriptionStart: "2026-05-01",
    subscriptionEnd: "2026-06-05",
    modules: {
      admissions: true,
      fees: true,
      attendance: true,
      results: true,
      notifications: true,
      courseRegistration: false,
      admitCards: true,
    }
  },
  {
    id: "stxavier",
    name: "St. Xavier High School",
    code: "SXHS-739",
    city: "Mumbai",
    state: "Maharashtra",
    address: "Fort, Colaba",
    pin: "400001",
    adminName: "Sister Mary D'Souza",
    adminEmail: "admin@stxaviermumbai.org",
    adminPhone: "+91 90088 11223",
    plan: "Basic",
    status: "Suspended",
    studentsCount: 120,
    createdDate: "2023-11-20",
    maxStudents: 150,
    academicYearStart: "June",
    subscriptionStart: "2026-01-01",
    subscriptionEnd: "2026-04-01",
    modules: {
      admissions: false,
      fees: true,
      attendance: true,
      results: false,
      notifications: true,
      courseRegistration: false,
      admitCards: false,
    }
  },
  {
    id: "novascholar",
    name: "Nova Scholars Academy",
    code: "NSA-441",
    city: "Hyderabad",
    state: "Telangana",
    address: "Gachibowli, Financial District",
    pin: "500032",
    adminName: "Srinivas Rao",
    adminEmail: "admin@novascholars.in",
    adminPhone: "+91 80011 22334",
    plan: "Premium",
    status: "Trial",
    studentsCount: 45,
    createdDate: "2026-02-01",
    maxStudents: 100,
    academicYearStart: "June",
    subscriptionStart: "2026-05-15",
    subscriptionEnd: "2026-05-28",
    modules: {
      admissions: true,
      fees: true,
      attendance: true,
      results: true,
      notifications: true,
      courseRegistration: true,
      admitCards: true,
    }
  }
];

const DEFAULT_SCHEDULED_MAINTENANCE = [
  {
    id: "sched-1",
    schoolId: "delhipublic",
    schoolName: "Delhi Elite Academy",
    module: "Fees",
    startDateTime: "2026-06-05T00:00",
    endDateTime: "2026-06-05T04:00",
    reason: "Upgrading fee gateway integration for CBSE online collections.",
    autoResume: true,
    status: "Scheduled"
  },
  {
    id: "sched-2",
    schoolId: "greenvalley",
    schoolName: "Green Valley Public School",
    module: "Course Registration",
    startDateTime: "2026-05-10T10:00",
    endDateTime: "2026-05-10T12:00",
    reason: "Elective registrations optimization.",
    autoResume: true,
    status: "Completed"
  }
];

const DEFAULT_ACTIVITY_LOGS = [
  { id: "log-1", user: "Super Admin", action: "Suspended St. Xavier High School", details: "Plan unpaid since last 3 months.", timestamp: "2026-05-30T10:45:00", schoolId: "stxavier" },
  { id: "log-2", user: "Super Admin", action: "Created School", details: "Nova Scholars Academy (Premium Plan)", timestamp: "2026-05-30T09:12:00", schoolId: "novascholar" },
  { id: "log-3", user: "admin@greenvalley.in", action: "Published Mid Term Report Cards", details: "All sections of Class 8 and 9 published.", timestamp: "2026-05-29T16:30:00", schoolId: "greenvalley" },
  { id: "log-4", user: "admin@greenvalley.in", action: "Recorded Student Fee Payment", details: "Aditya Verma - Class 8A - INR 15,500 (UPI)", timestamp: "2026-05-29T11:20:00", schoolId: "greenvalley" },
  { id: "log-5", user: "teacher@greenvalley.in", action: "Marked Daily Attendance", details: "Class 8A - 28 Present, 2 Absent", timestamp: "2026-05-29T08:45:00", schoolId: "greenvalley" }
];

const DEFAULT_CLASSES = [
  { id: "c-1", name: "Class 8", sections: ["A", "B"], studentsCount: 54, teacherName: "Mrs. Anjali Mehta", teacherId: "t-1" },
  { id: "c-2", name: "Class 9", sections: ["A", "B", "C"], studentsCount: 78, teacherName: "Mr. Rajeev Sen", teacherId: "t-2" },
  { id: "c-3", name: "Class 10", sections: ["A", "B"], studentsCount: 62, teacherName: "Ms. Shalini Iyer", teacherId: "t-3" },
  { id: "c-4", name: "Class 11", sections: ["Science", "Commerce"], studentsCount: 42, teacherName: "Dr. Amit Verma", teacherId: "t-4" },
  { id: "c-5", name: "Class 12", sections: ["Science", "Commerce"], studentsCount: 38, teacherName: "Mrs. Sunita Roy", teacherId: "t-5" }
];

const DEFAULT_TEACHERS = [
  { id: "t-1", name: "Mrs. Anjali Mehta", email: "teacher@greenvalley.in", phone: "+91 99887 11223", subject: "Mathematics", experience: "8 years", classTeacher: "Class 8A" },
  { id: "t-2", name: "Mr. Rajeev Sen", email: "rajeev.sen@greenvalley.in", phone: "+91 98888 77712", subject: "Advanced Physics", experience: "12 years", classTeacher: "Class 9A" },
  { id: "t-3", name: "Ms. Shalini Iyer", email: "shalini.iyer@greenvalley.in", phone: "+91 90011 22334", subject: "Computer Science", experience: "5 years", classTeacher: "Class 10A" },
  { id: "t-4", name: "Dr. Amit Verma", email: "amit.verma@greenvalley.in", phone: "+91 88127 72912", subject: "Inorganic Chemistry", experience: "15 years", classTeacher: "Class 11 Science" }
];

const DEFAULT_COURSES = [
  { id: "course-1", name: "Advanced Mathematics", teacher: "Mr. Rajeev Sen", seats: 30, available: 8, schedule: "Mon, Wed, Fri (10:00 AM)", desc: "Trigonometric theorems, calculus foundations, and complex algebra topics scoped for senior secondary prep.", registered: false },
  { id: "course-2", name: "Inorganic Chemistry Lab", teacher: "Dr. Amit Verma", seats: 25, available: 4, schedule: "Tue, Thu (02:00 PM)", desc: "Practical experimentations covering qualitative salt analyses and volumetric calculations.", registered: true },
  { id: "course-3", name: "Introductory Python Programming", teacher: "Mrs. Shalini Iyer", seats: 35, available: 12, schedule: "Wed, Fri (03:00 PM)", desc: "Interactive syntax coding covering basic data structures, control logic and turtle graphic animations.", registered: false },
  { id: "course-4", name: "English Shakespearean Literature", teacher: "Mrs. Sunita Roy", seats: 40, available: 20, schedule: "Mon, Thu (11:30 AM)", desc: "Detailed analytical reading of Merchant of Venice and Hamlet scripts.", registered: false }
];

const DEFAULT_STUDENTS = [
  {
    id: "stud-1",
    schoolId: "greenvalley",
    name: "Aditya Verma",
    rollNo: "GV-0801",
    class: "Class 8",
    section: "A",
    parentName: "Sanjay Verma",
    parentContact: "+91 98765 00111",
    feeStatus: "Paid",
    admissionDate: "2022-04-12",
    dob: "2012-08-14",
    gender: "Male",
    bloodGroup: "O+",
    aadhar: "4412 8890 1234",
    address: "Flat 402, Royal Residency, HSR Layout, Bangalore",
    emergencyContact: "+91 98765 00222",
    motherName: "Ritu Verma",
    documents: { tc: true, birthCert: true, photo: true, aadhar: true },
    attendance: { present: 92, absent: 4, late: 2, leave: 1 },
    attendanceLogs: {
      "2026-05-01": "Present", "2026-05-02": "Present", "2026-05-03": "Holiday",
      "2026-05-04": "Present", "2026-05-05": "Present", "2026-05-06": "Late",
      "2026-05-07": "Present", "2026-05-08": "Absent", "2026-05-09": "Holiday",
      "2026-05-11": "Present", "2026-05-12": "Present", "2026-05-13": "Present",
      "2026-05-14": "Leave", "2026-05-15": "Present", "2026-05-16": "Holiday",
      "2026-05-18": "Present", "2026-05-19": "Present", "2026-05-20": "Present",
      "2026-05-21": "Present", "2026-05-22": "Late", "2026-05-23": "Holiday",
      "2026-05-25": "Present", "2026-05-26": "Present", "2026-05-27": "Present",
      "2026-05-28": "Present", "2026-05-29": "Present", "2026-05-30": "Present"
    },
    grades: [
      { subject: "Mathematics", midterm: 88, final: 92, grade: "A1" },
      { subject: "Science", midterm: 82, final: 85, grade: "A2" },
      { subject: "English", midterm: 94, final: 91, grade: "A1" },
      { subject: "Social Science", midterm: 76, final: 80, grade: "B1" },
      { subject: "Hindi", midterm: 85, final: 88, grade: "A2" }
    ],
    invoices: [
      { id: "inv-101", desc: "Tuition & Lab Fee (Term 1)", amount: 15500, paid: 15500, date: "2026-05-29", mode: "UPI", ref: "UPI-440219827", status: "Paid" },
      { id: "inv-102", desc: "Sports & Annual Charges", amount: 4500, paid: 4500, date: "2026-04-10", mode: "Bank Transfer", ref: "TXN-902188172", status: "Paid" }
    ]
  },
  {
    id: "stud-2",
    schoolId: "greenvalley",
    name: "Priya Patel",
    rollNo: "GV-0802",
    class: "Class 8",
    section: "A",
    parentName: "Amit Patel",
    parentContact: "+91 99008 81721",
    feeStatus: "Pending",
    admissionDate: "2023-05-20",
    dob: "2013-02-11",
    gender: "Female",
    bloodGroup: "B+",
    aadhar: "8821 7712 9012",
    address: "Block C, 204, Oasis Apartments, Bellandur, Bangalore",
    emergencyContact: "+91 99008 81722",
    motherName: "Sarla Patel",
    documents: { tc: true, birthCert: true, photo: true, aadhar: false },
    attendance: { present: 74, absent: 15, late: 1, leave: 0 },
    attendanceLogs: {
      "2026-05-01": "Absent", "2026-05-02": "Present", "2026-05-03": "Holiday",
      "2026-05-04": "Present", "2026-05-05": "Absent", "2026-05-06": "Absent",
      "2026-05-07": "Present", "2026-05-08": "Present", "2026-05-09": "Holiday",
      "2026-05-11": "Absent", "2026-05-12": "Present", "2026-05-13": "Present",
      "2026-05-14": "Present", "2026-05-15": "Absent", "2026-05-16": "Holiday",
      "2026-05-18": "Present", "2026-05-19": "Absent", "2026-05-20": "Absent",
      "2026-05-21": "Present", "2026-05-22": "Present", "2026-05-23": "Holiday",
      "2026-05-25": "Absent", "2026-05-26": "Present", "2026-05-27": "Present",
      "2026-05-28": "Present", "2026-05-29": "Absent", "2026-05-30": "Present"
    },
    grades: [
      { subject: "Mathematics", midterm: 61, final: 68, grade: "C1" },
      { subject: "Science", midterm: 58, final: 62, grade: "C2" },
      { subject: "English", midterm: 78, final: 81, grade: "B1" },
      { subject: "Social Science", midterm: 65, final: 67, grade: "C1" },
      { subject: "Hindi", midterm: 70, final: 72, grade: "B2" }
    ],
    invoices: [
      { id: "inv-201", desc: "Tuition & Lab Fee (Term 1)", amount: 15500, paid: 0, date: "2026-05-15", mode: "-", ref: "-", status: "Pending" },
      { id: "inv-202", desc: "Sports & Annual Charges", amount: 4500, paid: 4500, date: "2026-04-05", mode: "Cash", ref: "CASH-881729", status: "Paid" }
    ]
  },
  {
    id: "stud-3",
    schoolId: "greenvalley",
    name: "Rohan Das",
    rollNo: "GV-0803",
    class: "Class 8",
    section: "B",
    parentName: "Pranab Das",
    parentContact: "+91 97711 00223",
    feeStatus: "Paid",
    admissionDate: "2023-06-01",
    dob: "2012-11-25",
    gender: "Male",
    bloodGroup: "A-",
    aadhar: "9011 8812 7734",
    address: "15, Green Glen Layout, Bellandur, Bangalore",
    emergencyContact: "+91 97711 00224",
    motherName: "Mitali Das",
    documents: { tc: false, birthCert: true, photo: true, aadhar: true },
    attendance: { present: 96, absent: 1, late: 0, leave: 1 },
    attendanceLogs: {
      "2026-05-01": "Present", "2026-05-02": "Present", "2026-05-03": "Holiday",
      "2026-05-04": "Present", "2026-05-05": "Present", "2026-05-06": "Present",
      "2026-05-07": "Present", "2026-05-08": "Present", "2026-05-09": "Holiday",
      "2026-05-11": "Present", "2026-05-12": "Present", "2026-05-13": "Present",
      "2026-05-14": "Present", "2026-05-15": "Present", "2026-05-16": "Holiday",
      "2026-05-18": "Present", "2026-05-19": "Present", "2026-05-20": "Leave",
      "2026-05-21": "Present", "2026-05-22": "Present", "2026-05-23": "Holiday",
      "2026-05-25": "Present", "2026-05-26": "Present", "2026-05-27": "Present",
      "2026-05-28": "Absent", "2026-05-29": "Present", "2026-05-30": "Present"
    },
    grades: [
      { subject: "Mathematics", midterm: 92, final: 95, grade: "A1" },
      { subject: "Science", midterm: 95, final: 97, grade: "A1" },
      { subject: "English", midterm: 89, final: 92, grade: "A1" },
      { subject: "Social Science", midterm: 91, final: 93, grade: "A1" },
      { subject: "Hindi", midterm: 82, final: 84, grade: "A2" }
    ],
    invoices: [
      { id: "inv-301", desc: "Tuition & Lab Fee (Term 1)", amount: 15500, paid: 15500, date: "2026-05-28", mode: "UPI", ref: "UPI-909281729", status: "Paid" },
      { id: "inv-302", desc: "Sports & Annual Charges", amount: 4500, paid: 4500, date: "2026-04-12", mode: "UPI", ref: "UPI-118277292", status: "Paid" }
    ]
  },
  {
    id: "stud-4",
    schoolId: "greenvalley",
    name: "Sneha Reddy",
    rollNo: "GV-0901",
    class: "Class 9",
    section: "A",
    parentName: "M. G. Reddy",
    parentContact: "+91 94400 11223",
    feeStatus: "Paid",
    admissionDate: "2021-04-15",
    dob: "2011-04-05",
    gender: "Female",
    bloodGroup: "O-",
    aadhar: "5512 9901 2234",
    address: "Villa 12, Sobha Green, Outer Ring Road, Bangalore",
    emergencyContact: "+91 94400 11224",
    motherName: "Vimala Reddy",
    documents: { tc: true, birthCert: true, photo: true, aadhar: true },
    attendance: { present: 98, absent: 0, late: 0, leave: 1 },
    attendanceLogs: {},
    grades: [
      { subject: "Mathematics", midterm: 95, final: 96, grade: "A1" },
      { subject: "Science", midterm: 97, final: 99, grade: "A1" }
    ],
    invoices: []
  },
  {
    id: "stud-5",
    schoolId: "greenvalley",
    name: "Karan Johar",
    rollNo: "GV-0902",
    class: "Class 9",
    section: "B",
    parentName: "Yash Johar",
    parentContact: "+91 98888 77777",
    feeStatus: "Pending",
    admissionDate: "2024-06-10",
    dob: "2011-10-10",
    gender: "Male",
    bloodGroup: "AB+",
    aadhar: "7712 8823 9912",
    address: "High Street Towers, Whitefield, Bangalore",
    emergencyContact: "+91 98888 77778",
    motherName: "Hiroo Johar",
    documents: { tc: true, birthCert: true, photo: true, aadhar: true },
    attendance: { present: 88, absent: 5, late: 3, leave: 2 },
    attendanceLogs: {},
    grades: [
      { subject: "Mathematics", midterm: 70, final: 72, grade: "B2" },
      { subject: "Science", midterm: 68, final: 70, grade: "B2" }
    ],
    invoices: []
  }
];

const DEFAULT_ADMISSIONS = [
  {
    id: "adm-1",
    schoolId: "greenvalley",
    name: "Aanya Singhal",
    appliedClass: "Class 8",
    date: "2026-05-25",
    documentsStatus: 75, // percentage
    reviewer: "Mrs. Anjali Mehta",
    status: "Under Review",
    dob: "2013-05-04",
    gender: "Female",
    bloodGroup: "A+",
    parentName: "Vijay Singhal",
    parentContact: "+91 95555 12345",
    motherName: "Renu Singhal",
    address: "Flat 101, Springfield Apartments, Sarjapur Road, Bangalore",
    previousSchool: "Standard Charter School, Gurgaon",
    previousClass: "Class 7",
    previousPercentage: "89.5%",
    interviewNotes: "Solid math credentials. Spoke fluently. Confirmed fit for CBSE Syllabus.",
    documents: { tc: true, birthCert: true, photo: true, aadhar: false }
  },
  {
    id: "adm-2",
    schoolId: "greenvalley",
    name: "Kabir Malhotra",
    appliedClass: "Class 9",
    date: "2026-05-20",
    documentsStatus: 100,
    reviewer: "Mr. Rajeev Sen",
    status: "Applications",
    dob: "2012-09-12",
    gender: "Male",
    bloodGroup: "B+",
    parentName: "Siddharth Malhotra",
    parentContact: "+91 98234 11223",
    motherName: "Alia Malhotra",
    address: "Block A-202, Prestige Park, Bangalore",
    previousSchool: "St. Joseph Convent, Pune",
    previousClass: "Class 8",
    previousPercentage: "92.0%",
    interviewNotes: "Scheduled for Monday. Documents completed.",
    documents: { tc: true, birthCert: true, photo: true, aadhar: true }
  },
  {
    id: "adm-3",
    schoolId: "greenvalley",
    name: "Meera Nair",
    appliedClass: "Class 8",
    date: "2026-05-28",
    documentsStatus: 50,
    reviewer: "Mrs. Anjali Mehta",
    status: "Under Review",
    dob: "2013-01-20",
    gender: "Female",
    bloodGroup: "O+",
    parentName: "Gopal Nair",
    parentContact: "+91 99881 77221",
    motherName: "Lakshmi Nair",
    address: "Orchard Heights, Electronic City, Bangalore",
    previousSchool: "Siddharth Academy, Kochi",
    previousClass: "Class 7",
    previousPercentage: "78.4%",
    interviewNotes: "Requires review on academic history.",
    documents: { tc: false, birthCert: true, photo: true, aadhar: false }
  },
  {
    id: "adm-4",
    schoolId: "greenvalley",
    name: "Tushar Kapoor",
    appliedClass: "Class 10",
    date: "2026-05-15",
    documentsStatus: 100,
    reviewer: "Ms. Shalini Iyer",
    status: "Approved",
    dob: "2011-03-30",
    gender: "Male",
    bloodGroup: "AB-",
    parentName: "Jeetendra Kapoor",
    parentContact: "+91 93222 11990",
    motherName: "Shobha Kapoor",
    address: "88, Balaji Gardens, Jayanagar, Bangalore",
    previousSchool: "DPS Bhopal",
    previousClass: "Class 9",
    previousPercentage: "84.0%",
    interviewNotes: "Excellent general knowledge. Standard verification passed.",
    documents: { tc: true, birthCert: true, photo: true, aadhar: true }
  }
];

const DEFAULT_NOTIFICATIONS = [
  {
    id: "notif-1",
    schoolId: "greenvalley",
    title: "Mid-Term Examinations Timetable Released",
    message: "Dear Students & Teachers, the timetable for the Mid-Term Exams starting from June 15th has been officially uploaded in your respective portals. Kindly check details and prepare. For any queries, contact the academic wing.",
    target: "All",
    priority: "Urgent",
    status: "Sent",
    category: "Exam",
    timestamp: "2 hours ago"
  },
  {
    id: "notif-2",
    schoolId: "greenvalley",
    title: "Term 1 School Fee Reminder",
    message: "This is a kind reminder to all parents that the final due date for the payment of Term 1 fees is June 5th, 2026. A late fine of INR 100 per day will be applicable thereafter.",
    target: "Individual Students",
    priority: "Important",
    status: "Sent",
    category: "Fee",
    timestamp: "1 day ago"
  },
  {
    id: "notif-3",
    schoolId: "greenvalley",
    title: "CBSE Science Fair Registration",
    message: "Green Valley Public School is hosting the Zonal CBSE Science Exhibition. Interested students of Class 8-12 must submit their project synopses by June 2nd, 2026 to their respective class teachers.",
    target: "Class",
    priority: "Normal",
    status: "Sent",
    category: "General",
    timestamp: "3 days ago"
  }
];

const DEFAULT_FEE_STRUCTURES = [
  { id: "fee-1", class: "Class 8", tuition: 12000, sports: 1500, lab: 2000, transport: 3500 },
  { id: "fee-2", class: "Class 9", tuition: 13500, sports: 1500, lab: 2500, transport: 3500 },
  { id: "fee-3", class: "Class 10", tuition: 15000, sports: 1500, lab: 3000, transport: 3500 },
  { id: "fee-4", class: "Class 11 (Science)", tuition: 18000, sports: 2000, lab: 4500, transport: 4000 },
  { id: "fee-5", class: "Class 12 (Science)", tuition: 20000, sports: 2000, lab: 5000, transport: 4000 }
];

const DEFAULT_PLANS = [
  {
    id: "basic",
    name: "Basic Plan",
    price: 5000,
    maxStudents: 150,
    duration: 30, // days
    modules: {
      admissions: false,
      fees: true,
      attendance: true,
      results: false,
      notifications: true,
      courseRegistration: false,
      admitCards: false,
    }
  },
  {
    id: "standard",
    name: "Standard Plan",
    price: 12000,
    maxStudents: 300,
    duration: 90, // days
    modules: {
      admissions: true,
      fees: true,
      attendance: true,
      results: true,
      notifications: true,
      courseRegistration: false,
      admitCards: true,
    }
  },
  {
    id: "premium",
    name: "Premium Plan",
    price: 25000,
    maxStudents: 500,
    duration: 365, // days
    modules: {
      admissions: true,
      fees: true,
      attendance: true,
      results: true,
      notifications: true,
      courseRegistration: true,
      admitCards: true,
    }
  }
];

// Helper functions for state persistence
const initializeDb = () => {
  const checkAndSet = (key, defaultVal) => {
    const val = localStorage.getItem(key);
    if (!val || val === "null" || val === "undefined") {
      localStorage.setItem(key, JSON.stringify(defaultVal));
    }
  };

  checkAndSet("em_schools", DEFAULT_SCHOOLS);
  checkAndSet("em_maintenance", DEFAULT_SCHEDULED_MAINTENANCE);
  checkAndSet("em_logs", DEFAULT_ACTIVITY_LOGS);
  checkAndSet("em_classes", DEFAULT_CLASSES);
  checkAndSet("em_teachers", DEFAULT_TEACHERS);
  checkAndSet("em_courses", DEFAULT_COURSES);
  checkAndSet("em_students", DEFAULT_STUDENTS);
  checkAndSet("em_admissions", DEFAULT_ADMISSIONS);
  checkAndSet("em_notifications", DEFAULT_NOTIFICATIONS);
  checkAndSet("em_fee_structures", DEFAULT_FEE_STRUCTURES);
  checkAndSet("em_plans", DEFAULT_PLANS);
};

initializeDb();

export const mockDb = {
  // Get all data
  getSchools: () => {
    try {
      return JSON.parse(localStorage.getItem("em_schools")) || DEFAULT_SCHOOLS;
    } catch (e) {
      return DEFAULT_SCHOOLS;
    }
  },
  getPlans: () => {
    try {
      return JSON.parse(localStorage.getItem("em_plans")) || DEFAULT_PLANS;
    } catch (e) {
      return DEFAULT_PLANS;
    }
  },
  getMaintenance: () => {
    try {
      return JSON.parse(localStorage.getItem("em_maintenance")) || DEFAULT_SCHEDULED_MAINTENANCE;
    } catch (e) {
      return DEFAULT_SCHEDULED_MAINTENANCE;
    }
  },
  getLogs: () => {
    try {
      return JSON.parse(localStorage.getItem("em_logs")) || DEFAULT_ACTIVITY_LOGS;
    } catch (e) {
      return DEFAULT_ACTIVITY_LOGS;
    }
  },
  getClasses: () => {
    try {
      return JSON.parse(localStorage.getItem("em_classes")) || DEFAULT_CLASSES;
    } catch (e) {
      return DEFAULT_CLASSES;
    }
  },
  getCourses: () => {
    try {
      return JSON.parse(localStorage.getItem("em_courses")) || DEFAULT_COURSES;
    } catch (e) {
      return DEFAULT_COURSES;
    }
  },
  getTeachers: () => {
    try {
      return JSON.parse(localStorage.getItem("em_teachers")) || DEFAULT_TEACHERS;
    } catch (e) {
      return DEFAULT_TEACHERS;
    }
  },
  getStudents: () => {
    try {
      return JSON.parse(localStorage.getItem("em_students")) || DEFAULT_STUDENTS;
    } catch (e) {
      return DEFAULT_STUDENTS;
    }
  },
  getAdmissions: () => {
    try {
      return JSON.parse(localStorage.getItem("em_admissions")) || DEFAULT_ADMISSIONS;
    } catch (e) {
      return DEFAULT_ADMISSIONS;
    }
  },
  getNotifications: () => {
    try {
      return JSON.parse(localStorage.getItem("em_notifications")) || DEFAULT_NOTIFICATIONS;
    } catch (e) {
      return DEFAULT_NOTIFICATIONS;
    }
  },
  getFeeStructures: () => {
    try {
      return JSON.parse(localStorage.getItem("em_fee_structures")) || DEFAULT_FEE_STRUCTURES;
    } catch (e) {
      return DEFAULT_FEE_STRUCTURES;
    }
  },

  // Setters
  saveSchools: (data) => localStorage.setItem("em_schools", JSON.stringify(data)),
  savePlans: (data) => localStorage.setItem("em_plans", JSON.stringify(data)),
  saveMaintenance: (data) => localStorage.setItem("em_maintenance", JSON.stringify(data)),
  saveLogs: (data) => localStorage.setItem("em_logs", JSON.stringify(data)),
  saveClasses: (data) => localStorage.setItem("em_classes", JSON.stringify(data)),
  saveTeachers: (data) => localStorage.setItem("em_teachers", JSON.stringify(data)),
  saveCourses: (data) => localStorage.setItem("em_courses", JSON.stringify(data)),
  saveStudents: (data) => localStorage.setItem("em_students", JSON.stringify(data)),
  saveAdmissions: (data) => localStorage.setItem("em_admissions", JSON.stringify(data)),
  saveNotifications: (data) => localStorage.setItem("em_notifications", JSON.stringify(data)),
  saveFeeStructures: (data) => localStorage.setItem("em_fee_structures", JSON.stringify(data)),

  // Insert helpers
  addLog: (user, action, details, schoolId = "greenvalley") => {
    const logs = mockDb.getLogs();
    const newLog = {
      id: `log-${Date.now()}`,
      user,
      action,
      details,
      timestamp: new Date().toISOString(),
      schoolId
    };
    logs.unshift(newLog);
    mockDb.saveLogs(logs.slice(0, 50)); // keep last 50 logs
  }
};
