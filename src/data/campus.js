import home from "../assets/images/campus/home.jpg";
import welcome from "../assets/images/campus/welcome.jpg";
import interests from "../assets/images/campus/interests.jpg";
import sketchOnboarding from "../assets/images/campus/sketch-onboarding.jpg";
import sketchDashboards from "../assets/images/campus/sketch-dashboards.jpg";
import sketchProfile from "../assets/images/campus/sketch-profile.jpg";
import sketchHome from "../assets/images/campus/sketch-home.jpg";
import wireHome from "../assets/images/campus/wire-home.jpg";
import wireWelcome from "../assets/images/campus/wire-welcome.jpg";
import wireUniversity from "../assets/images/campus/wire-university.jpg";
import maya from "../assets/images/campus/maya.jpg";
import ahmed from "../assets/images/campus/ahmed.jpg";
import sara from "../assets/images/campus/sara.jpg";
import userFlow from "../assets/images/campus/user-flow.jpg";

export const screens = {
  home: { src: home, width: 876, height: 1905, name: "Home screen" },
  welcome: { src: welcome, width: 803, height: 1752, name: "Welcome" },
  interests: { src: interests, width: 804, height: 1750, name: "Pick your interests" },
};

export const sketches = [
  { src: sketchOnboarding, width: 927, height: 783, name: "Welcome and choose your university" },
  { src: sketchDashboards, width: 1062, height: 783, name: "Two dashboard ideas" },
  { src: sketchProfile, width: 927, height: 886, name: "Interests and tell us about you" },
  { src: sketchHome, width: 534, height: 886, name: "The home screen that won" },
];

export const wireframes = [
  { src: wireHome, width: 774, height: 1692, name: "Dashboard" },
  { src: wireWelcome, width: 774, height: 1692, name: "Welcome" },
  { src: wireUniversity, width: 774, height: 1692, name: "Choose your university" },
];

export const originals = { userFlow };

export const layers = [
  {
    name: "Greeting",
    text: "Maya's photo, a good morning and a notification bell.",
    sketch: [9, 18],
    wire: [7.9, 14.1],
    home: [8, 18.2],
  },
  {
    name: "Search",
    text: "One bar for events, groups and clubs.",
    sketch: [18.5, 27.5],
    wire: [14.1, 20.4],
    home: [18.4, 25.6],
  },
  {
    name: "Quick access",
    text: "Events, groups and resources, one tap away.",
    sketch: [29, 50],
    wire: [21.6, 40.9],
    home: [26, 44.2],
  },
  {
    name: "Upcoming events",
    text: "What is happening, when, where, and a button to save it.",
    sketch: [52.5, 78],
    wire: [42.9, 64.2],
    home: [44.8, 68.9],
  },
  {
    name: "My study groups",
    text: "The groups Maya is in and how many members each one has.",
    wire: [66.2, 91.1],
    home: [69.6, 90],
  },
  {
    name: "Navigation",
    text: "Home, groups, calendar, chat and profile.",
    sketch: [88.5, 97.5],
    wire: [93, 99.9],
    home: [90, 98.4],
  },
];

export const overview = {
  text: "CampusConnect helps students find and join study groups by matching them with classmates based on shared courses, schedules, and learning preferences.",
  platform: ["Events", "Clubs", "Resources", "Calendar", "Notifications"],
};

export const problem = {
  title: "Finding the right study group",
  text: "Students often struggle to find classmates with matching courses, schedules, and learning preferences, making collaboration more difficult.",
  pains: [
    ["Hard to find the right people", "Students don't know who is taking the same courses."],
    ["Schedule mismatches", "Different timetables make it hard to study together."],
    ["Different learning styles", "It's difficult to find peers with similar study habits."],
    ["Lack of serious commitment", "Students struggle to find motivated and reliable partners."],
  ],
};

export const needs = {
  text: "Students want an easy way to find compatible classmates, match schedules, and build productive study groups that make learning more effective.",
  items: [
    ["Find relevant peers", "Connect with classmates taking the same courses."],
    ["Match schedules", "Find students who are available at similar times."],
    ["Improve learning", "Collaborate to stay motivated and achieve better results."],
  ],
};

export const personas = [
  {
    name: "Maya Hassan",
    type: "The new student",
    photo: maya,
    facts: [
      ["Age", "18"],
      ["Gender", "Female"],
      ["Year", "First year"],
      ["Major", "BIS"],
    ],
    quote: "I want to enjoy university life, but I don't know where to begin.",
    about:
      "Maya is a first-year student eager to experience campus life. She wants to make friends, join clubs, and attend events, but struggles to find information and often doesn't know where to begin.",
    goals: [
      "Make new friends",
      "Discover campus clubs",
      "Attend university events",
      "Feel connected to campus life",
    ],
    pains: [
      "Doesn't know what activities are available",
      "Often hears about events after they happen",
      "Finds it difficult to find students with similar interests",
    ],
    needs: ["Connect with students", "Timely event reminders", "Easy club discovery"],
  },
  {
    name: "Ahmed Khaled",
    type: "The busy senior",
    photo: ahmed,
    facts: [
      ["Age", "22"],
      ["Gender", "Male"],
      ["Year", "Senior"],
      ["Major", "CS"],
    ],
    quote: "I need everything organized in one place so I can focus on my work.",
    about:
      "Ahmed is preparing for graduation while balancing coursework, projects, and internships. He values efficiency and wants everything organized in one place.",
    goals: [
      "Manage academic tasks",
      "Improve time management",
      "Balance study and internships",
      "Complete projects successfully",
    ],
    pains: [
      "Difficult to coordinate with teammates",
      "Overwhelmed by multiple responsibilities",
      "Limited time to manage tasks",
    ],
    needs: ["Smart reminders", "Shared study resources", "Task organization"],
  },
  {
    name: "Sara Nabil",
    type: "The creative student",
    photo: sara,
    facts: [
      ["Age", "20"],
      ["Gender", "Female"],
      ["Year", "Third year"],
      ["Major", "Graphic design"],
    ],
    quote: "Great ideas become even better when you share them with the right people.",
    about:
      "Sara is a creative student who enjoys organizing university initiatives, participating in competitions, and collaborating with other students on creative projects. She is always looking for opportunities to share ideas and connect with students who have similar interests.",
    goals: [
      "Join creative projects",
      "Meet students with similar interests",
      "Participate in competitions",
      "Build a strong student network",
    ],
    pains: [
      "Hard to find students with similar interests",
      "Doesn't know about new competitions",
      "Misses collaboration opportunities",
    ],
    needs: ["Project collaboration", "Student networking", "Competition updates"],
  },
];

export const empathy = [
  {
    name: "Says",
    notes: [
      "“I don't know where to start”",
      "“How can I join this club?”",
      "“I want to meet new people”",
      "“I wish everything was in one place”",
    ],
  },
  {
    name: "Thinks",
    notes: [
      "I want to make new friends",
      "I don't want to miss campus opportunities",
      "I hope I can fit into university life",
      "I wish finding activities was easier",
    ],
  },
  {
    name: "Does",
    notes: [
      "Searches for clubs and events",
      "Follows university social media pages",
      "Talks to classmates about activities",
      "Follows student group chats",
    ],
  },
  {
    name: "Feels",
    notes: [
      "Excited about university life",
      "Excited to explore new opportunities",
      "Nervous about meeting new people",
      "Confused by too much information",
    ],
  },
];

export const flow = {
  start: [
    "Open CampusConnect",
    "Welcome / splash screen",
    "Onboarding (discover features)",
    "Login / sign up",
  ],
  question: "New user?",
  profile: "Complete profile (university, major, year, interests)",
  hub: "Home dashboard",
  branches: [
    {
      name: "Events",
      steps: ["Browse / search events", "Event details", "Register / save event", "Confirmation"],
    },
    {
      name: "Study groups",
      steps: ["Browse / search study groups", "Group details", "Join group", "Group chat / discussions"],
    },
    { name: "Clubs", steps: ["Browse clubs", "Club details", "Join club", "Club updates"] },
    { name: "Resources", steps: ["Browse resources", "Resource details", "Download / save resource"] },
    { name: "Calendar", steps: ["View schedule", "Add to calendar", "Set reminders"] },
    { name: "Notifications", steps: ["View all notifications", "Open notification", "Take action"] },
  ],
  end: ["Profile", "Edit profile / settings", "Help & support", "Log out"],
};

export const swatches = [
  ["#E9E1D8", "Background"],
  ["#F3EBE2", "Cards"],
  ["#7E6958", "Icons"],
  ["#8E7965", "Active tab"],
];

export const chapters = [
  ["overview", "Overview"],
  ["problem", "Problem"],
  ["personas", "Personas"],
  ["journey", "User journey"],
  ["process", "Design process"],
  ["final", "Final experience"],
];
