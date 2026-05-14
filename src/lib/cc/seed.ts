import type { Item, User } from "./types";

export const USERS: User[] = [
  { id: "riya", name: "Riya", email: "riya@campus.edu", role: "student", avatarColor: "var(--coral)" },
  { id: "arjun", name: "Arjun", email: "arjun@campus.edu", role: "student", avatarColor: "var(--sky)" },
  { id: "neha", name: "Neha", email: "neha@campus.edu", role: "student", avatarColor: "var(--mint)" },
  { id: "security", name: "Security", email: "security@campus.edu", role: "security", avatarColor: "var(--purple)" },
];

const img = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=70`;
const hoursAgo = (h: number) => new Date(Date.now() - 1000 * 60 * 60 * h).toISOString();

export const SEED_ITEMS: Item[] = [
  // Bottles
  { id: "i1", type: "lost", title: "Blue Milton bottle",
    description: "Lost my blue Milton water bottle near the cafeteria around lunch.",
    imageUrl: img("photo-1602143407151-7111542de6e8"),
    location: "Cafeteria", dateTime: hoursAgo(4),
    category: "Bottle", color: "Blue", posterId: "neha", posterName: "Neha",
    status: "open", tags: ["blue", "bottle", "milton", "cafeteria"] },
  { id: "i2", type: "found", title: "Blue water bottle",
    description: "Found a blue bottle on a cafeteria table. Has a white sticker.",
    imageUrl: img("photo-1523362628745-0c100150b504"),
    location: "Cafeteria", dateTime: hoursAgo(3),
    category: "Bottle", color: "Blue", posterId: "arjun", posterName: "Arjun",
    status: "open", tags: ["blue", "bottle", "cafeteria"] },

  // Wallets
  { id: "i3", type: "lost", title: "Black leather wallet",
    description: "Black bifold wallet with college ID inside. Lost near library.",
    imageUrl: img("photo-1627123424574-724758594e93"),
    location: "Library", dateTime: hoursAgo(22),
    category: "Wallet", color: "Black", posterId: "riya", posterName: "Riya",
    status: "open", tags: ["black", "wallet", "leather", "library"] },
  { id: "i4", type: "found", title: "Black wallet",
    description: "Picked up a black wallet near library stairs.",
    imageUrl: img("photo-1606503825008-909a67e63c3d"),
    location: "Library stairs", dateTime: hoursAgo(20),
    category: "Wallet", color: "Black", posterId: "neha", posterName: "Neha",
    status: "open", tags: ["black", "wallet", "library"] },

  // ID cards (use emoji fallback — better than wrong photos)
  { id: "i5", type: "lost", title: "Student ID card",
    description: "Lost my student ID card with blue lanyard near the seminar hall.",
    imageUrl: "",
    location: "Seminar Hall", dateTime: hoursAgo(30),
    category: "ID Card", color: "White", posterId: "arjun", posterName: "Arjun",
    status: "open", tags: ["id", "card", "student", "lanyard", "seminar"] },
  { id: "i6", type: "found", title: "College ID card",
    description: "Found a college ID card with blue lanyard near seminar hall entrance.",
    imageUrl: "",
    location: "Seminar Hall", dateTime: hoursAgo(28),
    category: "ID Card", color: "White", posterId: "riya", posterName: "Riya",
    status: "open", tags: ["id", "card", "college", "lanyard", "seminar"] },

  // Earbuds
  { id: "i7", type: "lost", title: "White AirPods",
    description: "Lost my AirPods in classroom B204 after lecture.",
    imageUrl: img("photo-1606220588913-b3aacb4d2f46"),
    location: "Classroom B204", dateTime: hoursAgo(8),
    category: "Earbuds", color: "White", posterId: "riya", posterName: "Riya",
    status: "open", tags: ["white", "airpods", "earbuds", "b204"] },
  { id: "i8", type: "found", title: "White earbuds",
    description: "Found white earbuds case near B-block corridor.",
    imageUrl: img("photo-1572569511254-d8f925fe2cbb"),
    location: "B-block", dateTime: hoursAgo(7),
    category: "Earbuds", color: "White", posterId: "arjun", posterName: "Arjun",
    status: "open", tags: ["white", "earbuds", "buds", "b-block"] },

  // Keys (emoji fallback for the messy photo)
  { id: "i9", type: "lost", title: "Keys with red keychain",
    description: "Set of 3 keys with a small red rubber keychain. Lost near parking.",
    imageUrl: "",
    location: "Parking", dateTime: hoursAgo(48),
    category: "Keys", color: "Red", posterId: "neha", posterName: "Neha",
    status: "open", tags: ["keys", "keychain", "red", "parking"] },
  { id: "i10", type: "found", title: "Bunch of keys",
    description: "Found keys with a red keychain near the parking lot floor.",
    imageUrl: "",
    location: "Parking lot", dateTime: hoursAgo(46),
    category: "Keys", color: "Red", posterId: "arjun", posterName: "Arjun",
    status: "open", tags: ["keys", "red", "keychain", "parking"] },

  // Calculator
  { id: "i11", type: "lost", title: "Casio calculator",
    description: "Forgot my Casio scientific calculator in the exam hall.",
    imageUrl: img("photo-1587145820266-a5951ee6f620"),
    location: "Exam Hall", dateTime: hoursAgo(60),
    category: "Calculator", color: "Black", posterId: "riya", posterName: "Riya",
    status: "open", tags: ["casio", "calculator", "exam"] },
  { id: "i12", type: "found", title: "Black calculator",
    description: "Found a black scientific calculator near exam room desks.",
    imageUrl: img("photo-1564939558297-fc396f18e5c7"),
    location: "Exam Room", dateTime: hoursAgo(58),
    category: "Calculator", color: "Black", posterId: "neha", posterName: "Neha",
    status: "open", tags: ["calculator", "exam", "casio"] },

  // Bag
  { id: "i13", type: "found", title: "Grey backpack",
    description: "Found a grey backpack left in the auditorium after the fest.",
    imageUrl: img("photo-1553062407-98eeb64c6a62"),
    location: "Auditorium", dateTime: hoursAgo(12),
    category: "Bag", color: "Grey", posterId: "neha", posterName: "Neha",
    status: "open", tags: ["bag", "backpack", "grey", "auditorium"] },

  // Charger
  { id: "i14", type: "lost", title: "iPhone charger + cable",
    description: "Left my white Apple charger plugged in at the library reading area.",
    imageUrl: img("photo-1591290619762-c81d2c769b50"),
    location: "Library", dateTime: hoursAgo(6),
    category: "Charger", color: "White", posterId: "arjun", posterName: "Arjun",
    status: "open", tags: ["charger", "apple", "iphone", "white", "library"] },

  // Notebook
  { id: "i15", type: "found", title: "Maths notebook",
    description: "Spiral-bound maths notebook with name on the first page.",
    imageUrl: img("photo-1531346878377-a5be20888e57"),
    location: "Lecture Hall 2", dateTime: hoursAgo(15),
    category: "Notebook", color: "Yellow", posterId: "riya", posterName: "Riya",
    status: "open", tags: ["notebook", "maths", "lecture"] },

  // Watch
  { id: "i16", type: "lost", title: "Black sports watch",
    description: "Lost my black digital sports watch in the gym locker area.",
    imageUrl: img("photo-1523275335684-37898b6baf30"),
    location: "Gym", dateTime: hoursAgo(36),
    category: "Watch", color: "Black", posterId: "neha", posterName: "Neha",
    status: "open", tags: ["watch", "black", "sports", "gym"] },

  // Umbrella
  { id: "i17", type: "found", title: "Black umbrella",
    description: "Found a folded black umbrella outside the canteen entrance.",
    imageUrl: img("photo-1519566657253-9aef88a7c0d9"),
    location: "Canteen entrance", dateTime: hoursAgo(2),
    category: "Bag", color: "Black", posterId: "arjun", posterName: "Arjun",
    status: "open", tags: ["umbrella", "black", "canteen"] },

  // Sunglasses
  { id: "i18", type: "lost", title: "Black Ray-Ban sunglasses",
    description: "Lost my black Ray-Ban shades near the basketball court.",
    imageUrl: img("photo-1572635196237-14b3f281503f"),
    location: "Basketball court", dateTime: hoursAgo(24),
    category: "Earbuds", color: "Black", posterId: "riya", posterName: "Riya",
    status: "open", tags: ["sunglasses", "rayban", "shades", "court"] },
];
