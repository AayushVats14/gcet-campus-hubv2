export const MAP_NODES = [
  {
    id: "block_f",
    name: "Block-F",
    short: "Block-F",
    x: 640,
    y: 65,
    type: "academic",
  },
  {
    id: "main_ground",
    name: "Main Ground",
    short: "Main Ground",
    x: 470,
    y: 155,
    type: "ground",
  },
  {
    id: "boys_hostel",
    name: "Boys' Hostel",
    short: "Boys' Hostel",
    x: 240,
    y: 155,
    type: "hostel",
  },
  {
    id: "girls_hostel",
    name: "Girls' Hostel",
    short: "Girls' Hostel",
    x: 145,
    y: 265,
    type: "hostel",
  },
  {
    id: "canteen",
    name: "Campus Canteen",
    short: "Canteen",
    x: 115,
    y: 365,
    type: "facility",
  },
  {
    id: "center",
    name: "Campus Center",
    short: "Center",
    x: 350,
    y: 280,
    type: "hub",
  },
  {
    id: "gate",
    name: "Main Gate",
    short: "Main Gate",
    x: 725,
    y: 255,
    type: "entry",
  },
  {
    id: "block_e",
    name: "Block-E",
    short: "Block-E",
    x: 615,
    y: 355,
    type: "academic",
  },
  {
    id: "cde_ground",
    name: "CDE Ground",
    short: "CDE Ground",
    x: 465,
    y: 370,
    type: "ground",
  },
  {
    id: "block_a",
    name: "Block-A",
    short: "Block-A",
    x: 205,
    y: 455,
    type: "academic",
  },
  {
    id: "block_c",
    name: "Block-C",
    short: "Block-C",
    x: 345,
    y: 435,
    type: "academic",
  },
  {
    id: "block_d",
    name: "Block-D",
    short: "Block-D",
    x: 615,
    y: 465,
    type: "academic",
  },
  {
    id: "block_b",
    name: "Block-B",
    short: "Block-B",
    x: 445,
    y: 515,
    type: "academic",
  },
];

// Weighted undirected graph (real approximate walking distances in meters)
export const MAP_GRAPH = {
  gate: { block_f: 225, main_ground: 115, center: 155, block_e: 90 },
  block_f: { gate: 225, main_ground: 160 },
  main_ground: { block_f: 160, gate: 115, center: 130, boys_hostel: 110 },
  boys_hostel: { main_ground: 110, center: 120, girls_hostel: 85 },
  girls_hostel: { boys_hostel: 85, center: 85, canteen: 45 },
  canteen: { girls_hostel: 45, center: 90, block_a: 80 },
  center: {
    gate: 155,
    main_ground: 130,
    boys_hostel: 120,
    girls_hostel: 85,
    canteen: 90,
    block_c: 70,
    cde_ground: 65,
    block_e: 95,
  },
  block_e: { gate: 90, center: 95, cde_ground: 55, block_d: 70 },
  cde_ground: { center: 65, block_e: 55, block_d: 70, block_c: 45 },
  block_a: { canteen: 80, block_c: 50, block_b: 100 },
  block_c: { center: 70, cde_ground: 45, block_a: 50, block_b: 75 },
  block_d: { block_e: 70, cde_ground: 70, block_b: 75 },
  block_b: { block_a: 100, block_c: 75, block_d: 75 },
};

export const INITIAL_BOOKS = [
  {
    id: "GCET-101",
    title: "Engineering Physics",
    author: "H.K. Dass",
    subject: "Physics",
    totalCopies: 4,
    availableCopies: 3,
    issuedTo: [
      {
        studentName: "Rohan Verma",
        rollNo: "2026CS014",
        dueDate: "2026-12-12",
      },
    ],
  },
  {
    id: "GCET-102",
    title: "Engineering Mathematics I",
    author: "B.S. Grewal",
    subject: "Mathematics",
    totalCopies: 2,
    availableCopies: 0,
    issuedTo: [
      {
        studentName: "Sneha Gupta",
        rollNo: "2026CS042",
        dueDate: "2026-11-29",
      }, // Overdue (generates fine)
      {
        studentName: "Aarav Mehta",
        rollNo: "2026IT019",
        dueDate: "2026-12-10",
      },
    ],
  },
  {
    id: "GCET-103",
    title: "Let Us C (19th Edition)",
    author: "Yashavant Kanetkar",
    subject: "PPS / C Programming",
    totalCopies: 5,
    availableCopies: 4,
    issuedTo: [
      {
        studentName: "Priya Singh",
        rollNo: "2026CS088",
        dueDate: "2026-12-15",
      },
    ],
  },
  {
    id: "GCET-104",
    title: "Basic Electrical Engineering",
    author: "V.K. Mehta",
    subject: "Electrical",
    totalCopies: 3,
    availableCopies: 3,
    issuedTo: [],
  },
  {
    id: "GCET-105",
    title: "Engineering Chemistry",
    author: "Jain & Jain",
    subject: "Chemistry",
    totalCopies: 2,
    availableCopies: 0,
    issuedTo: [
      {
        studentName: "Kabir Sharma",
        rollNo: "2026EC027",
        dueDate: "2026-12-08",
      },
      { studentName: "Diya Nair", rollNo: "2026CS061", dueDate: "2026-12-16" },
    ],
  },
];

export const INITIAL_TICKETS = [
  {
    id: "TKT-401",
    category: "Electrical",
    location: "Block C, Room 204",
    description:
      "Projector HDMI cable is loose and screen flickers during lectures.",
    status: "Working",
    date: "Dec 3",
  },
  {
    id: "TKT-402",
    category: "IT/Network",
    location: "Block B, CS Lab 2",
    description: "Wi-Fi access point drops connections every 10 minutes.",
    status: "Pending",
    date: "Dec 4",
  },
  {
    id: "TKT-403",
    category: "Sanitation",
    location: "Canteen Drinking Water Cooler",
    description: "Water filter pressure is very low and tray needs cleaning.",
    status: "Resolved",
    date: "Dec 1",
  },
];

export const INITIAL_NOTICES = [
  {
    id: 1,
    title: "End-Semester Practical Viva Schedule",
    date: "Dec 4, 2026",
    sender: "Dean Academics",
    content:
      "External practical exams for 1st-year B.Tech sections begin Dec 14. Bring signed lab manuals and college ID cards.",
    isUrgent: true,
  },
  {
    id: 2,
    title: "Central Library Extended Hours",
    date: "Dec 2, 2026",
    sender: "Chief Librarian",
    content:
      "The reading hall will remain open until 8:00 PM on weekdays throughout exam preparation week.",
    isUrgent: false,
  },
];

export const INITIAL_VAULT = [
  {
    id: 1,
    subject: "Engineering Mathematics I",
    type: "PYQ",
    detail: "AKTU 2022–2025 Solved Papers",
    link: "https://drive.google.com",
  },
  {
    id: 2,
    subject: "Engineering Physics",
    type: "Notes",
    detail: "Units 1–5 Complete Quantum & Optics",
    link: "https://drive.google.com",
  },
  {
    id: 3,
    subject: "Programming for Problem Solving (C)",
    type: "Lab Manual",
    detail: "Pointers, Arrays & File Handling Programs",
    link: "https://drive.google.com",
  },
  {
    id: 4,
    subject: "Basic Electrical Engineering",
    type: "PYQ",
    detail: "AC Circuits & Transformers Question Bank",
    link: "https://drive.google.com",
  },
  {
    id: 5,
    subject: "Engineering Chemistry",
    type: "Notes",
    detail: "Polymers, Corrosion & Spectroscopy PDF",
    link: "https://drive.google.com",
  },
  {
    id: 6,
    subject: "Fundamentals of Mechanical Eng.",
    type: "PYQ",
    detail: "Last 3 Years Unit-Wise Important Questions",
    link: "https://drive.google.com",
  },
];
