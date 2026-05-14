import type { Item, User } from "./types";

export const USERS: User[] = [
  { id: "riya", name: "Riya", email: "riya@campus.edu", role: "student", avatarColor: "var(--coral)" },
  { id: "arjun", name: "Arjun", email: "arjun@campus.edu", role: "student", avatarColor: "var(--sky)" },
  { id: "neha", name: "Neha", email: "neha@campus.edu", role: "student", avatarColor: "var(--mint)" },
  { id: "security", name: "Security", email: "security@campus.edu", role: "security", avatarColor: "var(--purple)" },
];

const img = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=70`;

export const SEED_ITEMS: Item[] = [
  {
    id: "i1", type: "lost", title: "Blue Milton bottle",
    description: "Lost my blue Milton water bottle near the cafeteria around lunch.",
    imageUrl: img("photo-1602143407151-7111542de6e8"),
    location: "Cafeteria", dateTime: new Date(Date.now() - 1000*60*60*4).toISOString(),
    category: "Bottle", color: "Blue", posterId: "neha", posterName: "Neha",
    status: "open", tags: ["blue", "bottle", "milton", "cafeteria"],
  },
  {
    id: "i2", type: "found", title: "Blue water bottle",
    description: "Found a blue bottle on a cafeteria table. Has a white sticker.",
    imageUrl: img("photo-1523362628745-0c100150b504"),
    location: "Cafeteria", dateTime: new Date(Date.now() - 1000*60*60*3).toISOString(),
    category: "Bottle", color: "Blue", posterId: "arjun", posterName: "Arjun",
    status: "open", tags: ["blue", "bottle", "cafeteria"],
  },
  {
    id: "i3", type: "lost", title: "Black leather wallet",
    description: "Black bifold wallet with college ID inside. Lost near library.",
    imageUrl: img("photo-1627123424574-724758594e93"),
    location: "Library", dateTime: new Date(Date.now() - 1000*60*60*22).toISOString(),
    category: "Wallet", color: "Black", posterId: "riya", posterName: "Riya",
    status: "open", tags: ["black", "wallet", "leather", "library"],
  },
  {
    id: "i4", type: "found", title: "Black wallet",
    description: "Picked up a black wallet near library stairs.",
    imageUrl: img("photo-1606503825008-909a67e63c3d"),
    location: "Library stairs", dateTime: new Date(Date.now() - 1000*60*60*20).toISOString(),
    category: "Wallet", color: "Black", posterId: "neha", posterName: "Neha",
    status: "open", tags: ["black", "wallet", "library"],
  },
  {
    id: "i5", type: "lost", title: "Student ID card",
    description: "Lost my student ID card near the seminar hall.",
    imageUrl: img("photo-1606760227091-3dd870d97f1d"),
    location: "Seminar Hall", dateTime: new Date(Date.now() - 1000*60*60*30).toISOString(),
    category: "ID Card", color: "White", posterId: "arjun", posterName: "Arjun",
    status: "open", tags: ["id", "card", "student", "seminar"],
  },
  {
    id: "i6", type: "found", title: "College ID card",
    description: "Found a college ID card near seminar hall entrance.",
    imageUrl: img("photo-1568234928966-359c35dd8327"),
    location: "Seminar Hall", dateTime: new Date(Date.now() - 1000*60*60*28).toISOString(),
    category: "ID Card", color: "White", posterId: "riya", posterName: "Riya",
    status: "open", tags: ["id", "card", "college", "seminar"],
  },
  {
    id: "i7", type: "lost", title: "White AirPods",
    description: "Lost my AirPods in classroom B204 after lecture.",
    imageUrl: img("photo-1606220588913-b3aacb4d2f46"),
    location: "Classroom B204", dateTime: new Date(Date.now() - 1000*60*60*8).toISOString(),
    category: "Earbuds", color: "White", posterId: "riya", posterName: "Riya",
    status: "open", tags: ["white", "airpods", "earbuds", "b204"],
  },
  {
    id: "i8", type: "found", title: "White earbuds",
    description: "Found white earbuds case near B-block corridor.",
    imageUrl: img("photo-1572569511254-d8f925fe2cbb"),
    location: "B-block", dateTime: new Date(Date.now() - 1000*60*60*7).toISOString(),
    category: "Earbuds", color: "White", posterId: "arjun", posterName: "Arjun",
    status: "open", tags: ["white", "earbuds", "buds", "b-block"],
  },
  {
    id: "i9", type: "lost", title: "Keys with red keychain",
    description: "Set of keys with a small red keychain. Lost near parking.",
    imageUrl: img("photo-1582550945154-66a7f5a78a37"),
    location: "Parking", dateTime: new Date(Date.now() - 1000*60*60*48).toISOString(),
    category: "Keys", color: "Red", posterId: "neha", posterName: "Neha",
    status: "open", tags: ["keys", "keychain", "red", "parking"],
  },
  {
    id: "i10", type: "found", title: "Bunch of keys",
    description: "Found keys lying on the parking lot floor.",
    imageUrl: img("photo-1582550945154-66a7f5a78a37"),
    location: "Parking lot", dateTime: new Date(Date.now() - 1000*60*60*46).toISOString(),
    category: "Keys", color: "Silver", posterId: "arjun", posterName: "Arjun",
    status: "open", tags: ["keys", "parking"],
  },
  {
    id: "i11", type: "lost", title: "Casio calculator",
    description: "Forgot my Casio scientific calculator in the exam hall.",
    imageUrl: img("photo-1587145820266-a5951ee6f620"),
    location: "Exam Hall", dateTime: new Date(Date.now() - 1000*60*60*60).toISOString(),
    category: "Calculator", color: "Black", posterId: "riya", posterName: "Riya",
    status: "open", tags: ["casio", "calculator", "exam"],
  },
  {
    id: "i12", type: "found", title: "Calculator",
    description: "Found a black calculator near exam room desks.",
    imageUrl: img("photo-1564939558297-fc396f18e5c7"),
    location: "Exam Room", dateTime: new Date(Date.now() - 1000*60*60*58).toISOString(),
    category: "Calculator", color: "Black", posterId: "neha", posterName: "Neha",
    status: "open", tags: ["calculator", "exam"],
  },
];