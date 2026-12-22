
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard, CalendarDays, Wallet, CreditCard, Users,
  UserRoundCheck, Package, ShoppingBag, ShoppingCart, Truck,
  Boxes, MapPin, Wrench, FileText, Megaphone, BookOpen,
  Image, Ticket, HelpCircle, Shield, UserCog, Activity,
  Monitor, Headset, MessageCircle, MessagesSquare, Bot,
  Settings, Search, Bell, Plus, Download, Filter, RefreshCw,
  ChevronDown, ChevronLeft, ChevronRight, Menu, X,
  Eye, Pencil, Trash2, Check, Clock, AlertCircle,
  IndianRupee, CalendarCheck, Star,
  ArrowUpRight, LogOut, Moon, Sun, Send, Globe,
  Layers, Database, MessageSquare, UserPlus,
  ClipboardList, BarChart3, CircleCheck, MapPinned,
  Phone, Mail, User, CreditCard as PaymentIcon,
  History, ClipboardCheck, UserCheck, RotateCcw,
  SlidersHorizontal, ArrowDownRight, Minus
} from "lucide-react";
import { isSupabaseConfigured } from "./lib/supabase.js";
import {
  assignCoreBookingProvider,
  createCoreBooking,
  deactivateCoreRecord,
  editCoreBooking,
  loadCoreData,
  saveCoreRecord,
  updateCoreBookingStatus,
} from "./lib/coreData.js";
import { useAuth } from "./auth/AuthContext.js";
import AssistantChat from "./components/AssistantChat.jsx";

const STORAGE_KEY = "astra-os-complete-v2";
const EMPTY_RECORDS = [];
const CORE_DATA_KEYS = ["Users", "Providers", "Services", "Bookings"];

const navigation = [
  {
    title: "CORE OPERATIONS",
    items: [
      ["Dashboard", LayoutDashboard],
      ["Bookings", CalendarDays],
      ["Payouts", Wallet],
      ["Payment History", CreditCard],
      ["Wallets", Wallet],
      ["Users", Users],
      ["Providers", UserRoundCheck],
      ["AMC", CalendarCheck],
      ["POS Booking", ShoppingCart],
    ],
  },
  {
    title: "E-COMMERCE",
    items: [
      ["Ecommerce Dashboard", BarChart3],
      ["Products", Package],
      ["Stock", Boxes],
      ["Low Stock", AlertCircle],
      ["Categories", Layers],
      ["Leads", UserPlus],
      ["Orders", ShoppingBag],
      ["Shipping", Truck],
      ["Refunds", RefreshCw],
      ["Product POS", ShoppingCart],
    ],
  },
  {
    title: "SERVICE MANAGEMENT",
    items: [
      ["Service Management", Wrench],
      ["Cities", MapPin],
      ["Assets & Inventory", Database],
      ["Invoices", FileText],
      ["Lead Management", Users],
      ["Referrals", UserPlus],
      ["Complaints", AlertCircle],
      ["Reviews", Star],
    ],
  },
  {
    title: "MARKETING & CONTENT",
    items: [
      ["Broadcasting", Megaphone],
      ["Blogs", BookOpen],
      ["Blog Categories", Layers],
      ["Custom Pages", FileText],
      ["Slider Images", Image],
      ["Promo Banners", Image],
      ["Rate Cards", IndianRupee],
      ["Coupons", Ticket],
      ["FAQs", HelpCircle],
    ],
  },
  {
    title: "ADMINISTRATION",
    items: [
      ["Roles & Permissions", Shield],
      ["Administrators", UserCog],
      ["Activity Logs", Activity],
      ["Active Sessions", Monitor],
      ["Knowledge Base", BookOpen],
    ],
  },
  {
    title: "AGENTS & COMMUNICATION",
    items: [
      ["AI Dashboard", Bot],
      ["Booking Desk", ClipboardList],
      ["Dispatch", Truck],
      ["Support Desk", Headset],
      ["Agent Analytics", BarChart3],
      ["Agent Finance", Wallet],
      ["Concierge", MessageCircle],
      ["Customer Support", Headset],
      ["Customer Booking", CalendarDays],
      ["Manage Bookings", MessagesSquare],
    ],
  },
  {
    title: "SYSTEM",
    items: [
      ["Message Reader", MessageSquare],
      ["Proactive Messages", Send],
      ["WhatsApp Chats", MessageCircle],
      ["Message Log", FileText],
      ["System Support", HelpCircle],
      ["Settings", Settings],
    ],
  },
];

const initialData = {
  Bookings: [
    {
      id: "AST-1001",
      customer: "Rahul Kumar",
      phone: "9876543210",
      email: "rahul@email.com",
      address: "Boring Road, Patna, Bihar",
      city: "Patna",
      service: "Home Cleaning",
      provider: "Amit Sharma",
      date: "2026-12-20",
      time: "10:00 AM",
      amount: 499,
      paymentMethod: "UPI",
      paymentStatus: "Paid",
      status: "Pending",
      callStatus: "Connected",
      notes: "Customer requested morning slot.",
      createdAt: "2026-12-20T09:00:00",
      timeline: [
        { label: "Booking created", detail: "Booking received", time: "09:00 AM" },
      ],
    },
    {
      id: "AST-1002",
      customer: "Priya Singh",
      phone: "9876543211",
      email: "priya@email.com",
      address: "Gandhi Maidan, Patna, Bihar",
      city: "Patna",
      service: "AC Repair",
      provider: "Rohit Kumar",
      date: "2026-12-20",
      time: "12:00 PM",
      amount: 399,
      paymentMethod: "Cash",
      paymentStatus: "Pending",
      status: "Ongoing",
      callStatus: "Pending",
      notes: "AC cooling issue.",
      createdAt: "2026-12-20T09:30:00",
      timeline: [
        { label: "Booking created", detail: "Booking received", time: "09:30 AM" },
        { label: "Provider assigned", detail: "Rohit Kumar assigned", time: "10:00 AM" },
        { label: "Service started", detail: "Provider started the service", time: "12:00 PM" },
      ],
    },
    {
      id: "AST-1003",
      customer: "Aman Verma",
      phone: "9876543212",
      email: "aman@email.com",
      address: "Gaya Road, Gaya, Bihar",
      city: "Gaya",
      service: "Electrician",
      provider: "Suresh Das",
      date: "2026-12-19",
      time: "02:00 PM",
      amount: 199,
      paymentMethod: "UPI",
      paymentStatus: "Paid",
      status: "Completed",
      callStatus: "Connected",
      notes: "Switchboard repair.",
      createdAt: "2026-12-19T10:00:00",
      timeline: [
        { label: "Booking created", detail: "Booking received", time: "10:00 AM" },
        { label: "Provider assigned", detail: "Suresh Das assigned", time: "11:00 AM" },
        { label: "Service completed", detail: "Job completed successfully", time: "03:30 PM" },
      ],
    },
    {
      id: "AST-1004",
      customer: "Neha Gupta",
      phone: "9876543213",
      email: "neha@email.com",
      address: "Civil Lines, Gaya, Bihar",
      city: "Gaya",
      service: "Plumbing",
      provider: "Unassigned",
      date: "2026-12-19",
      time: "04:00 PM",
      amount: 249,
      paymentMethod: "Cash",
      paymentStatus: "Unpaid",
      status: "Cancelled",
      callStatus: "Not Connected",
      notes: "Customer cancelled the request.",
      createdAt: "2026-12-19T11:00:00",
      timeline: [
        { label: "Booking created", detail: "Booking received", time: "11:00 AM" },
        { label: "Booking cancelled", detail: "Cancelled by customer", time: "12:00 PM" },
      ],
    },
  ],

  Users: [
    { id: "USR-001", name: "Rahul Kumar", email: "rahul@email.com", phone: "9876543210", city: "Patna", status: "Active" },
    { id: "USR-002", name: "Priya Singh", email: "priya@email.com", phone: "9876543211", city: "Gaya", status: "Active" },
    { id: "USR-003", name: "Aman Verma", email: "aman@email.com", phone: "9876543212", city: "Delhi", status: "Inactive" },
  ],

  Providers: [
    { id: "PRV-001", name: "Amit Sharma", phone: "9876543201", service: "Cleaning", rating: "4.8", status: "Active", availability: "Available", city: "Patna" },
    { id: "PRV-002", name: "Rohit Kumar", phone: "9876543202", service: "AC Repair", rating: "4.6", status: "Active", availability: "Busy", city: "Patna" },
    { id: "PRV-003", name: "Suresh Das", phone: "9876543203", service: "Electrician", rating: "4.5", status: "Active", availability: "Available", city: "Gaya" },
  ],

  Products: [
    { id: "PRD-001", name: "Cleaning Kit", sku: "CLN-001", category: "Cleaning", price: 499, stock: 25, status: "Active" },
    { id: "PRD-002", name: "AC Filter", sku: "AC-002", category: "AC", price: 399, stock: 5, status: "Active" },
    { id: "PRD-003", name: "Pipe Set", sku: "PLB-003", category: "Plumbing", price: 249, stock: 0, status: "Inactive" },
  ],

  Orders: [
    { id: "ORD-001", customer: "Rahul Kumar", total: 499, date: "2026-12-20", status: "Processing" },
    { id: "ORD-002", customer: "Priya Singh", total: 899, date: "2026-12-19", status: "Delivered" },
  ],

  Services: [
    { id: "SRV-001", name: "Home Cleaning", category: "Cleaning", price: 499, bookings: 120, status: "Active" },
    { id: "SRV-002", name: "Electrician", category: "Electrical", price: 199, bookings: 85, status: "Active" },
    { id: "SRV-003", name: "Plumbing", category: "Plumbing", price: 249, bookings: 65, status: "Active" },
    { id: "SRV-004", name: "AC Repair", category: "Appliance", price: 399, bookings: 90, status: "Active" },
  ],

  Complaints: [
    { id: "CMP-001", customer: "Rahul Kumar", subject: "Late service", date: "2026-12-20", priority: "High", status: "Open" },
    { id: "CMP-002", customer: "Priya Singh", subject: "Payment issue", date: "2026-12-19", priority: "Medium", status: "Resolved" },
  ],

  Reviews: [
    { id: "REV-001", customer: "Aman Verma", service: "Electrician", rating: "5", review: "Excellent service", status: "Published" },
    { id: "REV-002", customer: "Neha Gupta", service: "Cleaning", rating: "4", review: "Good experience", status: "Published" },
  ],

  Cities: [
    { id: "CTY-001", city: "Patna", state: "Bihar", status: "Active" },
    { id: "CTY-002", city: "Gaya", state: "Bihar", status: "Active" },
    { id: "CTY-003", city: "Delhi", state: "Delhi", status: "Active" },
  ],

  Payouts: [
    { id: "PAY-001", provider: "Amit Sharma", amount: 2500, date: "2026-12-20", status: "Pending" },
    { id: "PAY-002", provider: "Rohit Kumar", amount: 1800, date: "2026-12-19", status: "Paid" },
  ],

  "Payment History": [
    { id: "TXN-001", customer: "Rahul Kumar", method: "UPI", amount: 499, date: "2026-12-20", status: "Success" },
    { id: "TXN-002", customer: "Priya Singh", method: "Cash", amount: 399, date: "2026-12-19", status: "Success" },
  ],
};

const titles = {
  AMC: "AMC Management",
  Services: "Service Management",
  "Ecommerce Dashboard": "E-commerce Dashboard",
  "Agent Analytics": "Agent Analytics",
  "Agent Finance": "Agent Finance",
  "Roles & Permissions": "Roles and Permissions",
  "WhatsApp Chats": "WhatsApp Chats",
};

const moduleField = (key, type = "text", required = false, options, defaultValue) => ({
  key,
  label: key.replace(/([A-Z])/g, " $1").replace(/^./, (letter) => letter.toUpperCase()),
  type,
  required,
  ...(options ? { options } : {}),
  ...(defaultValue !== undefined ? { defaultValue } : {}),
});

const moduleSelect = (key, options, defaultValue = options[0], required = true) =>
  moduleField(key, "select", required, options, defaultValue);

const moduleStatus = (options = ["Active", "Inactive"], defaultValue = options[0]) =>
  moduleSelect("status", options, defaultValue);

const moduleSchemas = {
  Payouts: [
    moduleField("provider", "text", true),
    moduleField("amount", "number", true),
    moduleField("date", "date", true),
    moduleSelect("method", ["Bank Transfer", "UPI", "Cash"], "Bank Transfer", false),
    moduleStatus(["Pending", "Processing", "Paid", "Failed"], "Pending"),
  ],
  "Payment History": [
    moduleField("customer", "text", true),
    moduleSelect("method", ["UPI", "Card", "Cash", "Bank Transfer"]),
    moduleField("amount", "number", true),
    moduleField("date", "date", true),
    moduleStatus(["Pending", "Processing", "Success", "Failed"], "Pending"),
  ],
  Wallets: [
    moduleField("owner", "text", true),
    moduleSelect("type", ["Customer", "Provider", "Business"]),
    moduleField("balance", "number", true),
    moduleSelect("currency", ["INR"], "INR"),
    moduleStatus(),
  ],
  Users: [
    moduleField("name", "text", true),
    moduleField("email", "email", true),
    moduleField("phone", "tel", true),
    moduleField("city", "text"),
    moduleStatus(),
  ],
  Providers: [
    moduleField("name", "text", true),
    moduleField("phone", "tel", true),
    moduleField("service", "text", true),
    moduleField("rating", "number"),
    moduleSelect("availability", ["Available", "Busy", "Unavailable"], "Available"),
    moduleField("city"),
    moduleStatus(),
  ],
  AMC: [
    moduleField("customer", "text", true),
    moduleField("service", "text", true),
    moduleField("plan", "text", true),
    moduleField("startDate", "date", true),
    moduleField("endDate", "date", true),
    moduleField("amount", "number", true),
    moduleStatus(["Active", "Expired", "Pending", "Cancelled"], "Active"),
  ],
  Products: [
    moduleField("name", "text", true),
    moduleField("sku", "text", true),
    moduleField("category", "text", true),
    moduleField("price", "number", true),
    moduleField("stock", "number", true),
    moduleStatus(),
  ],
  Stock: [
    moduleField("product", "text", true),
    moduleField("sku", "text", true),
    moduleField("location", "text", true),
    moduleField("quantity", "number", true),
    moduleField("reorderLevel", "number", true),
    moduleField("lastUpdated", "date", true),
    moduleStatus(["In Stock", "Low Stock", "Out of Stock"], "In Stock"),
  ],
  Categories: [
    moduleField("name", "text", true),
    moduleField("slug", "text", true),
    moduleField("parentCategory"),
    moduleField("description", "textarea"),
    moduleStatus(),
  ],
  Leads: [
    moduleField("name", "text", true),
    moduleField("email", "email"),
    moduleField("phone", "tel", true),
    moduleSelect("source", ["Website", "Referral", "Phone", "Social", "Other"]),
    moduleField("assignedTo"),
    moduleField("followUpDate", "date"),
    moduleStatus(["New", "Contacted", "Qualified", "Converted", "Lost"], "New"),
  ],
  Orders: [
    moduleField("customer", "text", true),
    moduleField("items", "textarea"),
    moduleField("total", "number", true),
    moduleField("date", "date", true),
    moduleStatus(["Pending", "Processing", "Shipped", "Delivered", "Cancelled"], "Pending"),
  ],
  Shipping: [
    moduleField("orderId", "text", true),
    moduleField("carrier", "text", true),
    moduleField("trackingId", "text"),
    moduleField("dispatchDate", "date"),
    moduleField("estimatedDelivery", "date"),
    moduleStatus(["Pending", "In Transit", "Delivered", "Delayed", "Returned"], "Pending"),
  ],
  Refunds: [
    moduleField("orderId", "text", true),
    moduleField("customer", "text", true),
    moduleField("amount", "number", true),
    moduleField("reason", "textarea", true),
    moduleField("date", "date", true),
    moduleStatus(["Requested", "Processing", "Approved", "Rejected", "Paid"], "Requested"),
  ],
  "Service Management": [
    moduleField("name", "text", true),
    moduleField("category", "text", true),
    moduleField("price", "number", true),
    moduleField("durationMinutes", "number"),
    moduleField("description", "textarea"),
    moduleStatus(),
  ],
  Cities: [
    moduleField("city", "text", true),
    moduleField("state", "text", true),
    moduleField("country"),
    moduleStatus(),
  ],
  "Assets & Inventory": [
    moduleField("name", "text", true),
    moduleField("category", "text", true),
    moduleField("location", "text", true),
    moduleField("quantity", "number", true),
    moduleSelect("condition", ["New", "Good", "Needs Repair", "Retired"], "Good"),
    moduleStatus(),
  ],
  Invoices: [
    moduleField("invoiceNo", "text", true),
    moduleField("customer", "text", true),
    moduleField("issueDate", "date", true),
    moduleField("dueDate", "date", true),
    moduleField("amount", "number", true),
    moduleStatus(["Draft", "Unpaid", "Overdue", "Paid", "Cancelled"], "Draft"),
  ],
  "Lead Management": [
    moduleField("name", "text", true),
    moduleField("phone", "tel", true),
    moduleField("email", "email"),
    moduleField("source"),
    moduleField("assignedTo"),
    moduleField("followUpDate", "date"),
    moduleStatus(["New", "Contacted", "Qualified", "Converted", "Lost"], "New"),
  ],
  Referrals: [
    moduleField("referrer", "text", true),
    moduleField("referredCustomer", "text", true),
    moduleField("rewardAmount", "number"),
    moduleField("date", "date", true),
    moduleStatus(["Pending", "Qualified", "Rewarded", "Rejected"], "Pending"),
  ],
  Complaints: [
    moduleField("customer", "text", true),
    moduleField("subject", "text", true),
    moduleField("date", "date", true),
    moduleSelect("priority", ["Low", "Medium", "High", "Urgent"], "Medium"),
    moduleField("description", "textarea"),
    moduleStatus(["Open", "In Progress", "Resolved", "Closed"], "Open"),
  ],
  Reviews: [
    moduleField("customer", "text", true),
    moduleField("service", "text", true),
    moduleField("rating", "number", true),
    moduleField("review", "textarea", true),
    moduleStatus(["Pending", "Published", "Hidden"], "Pending"),
  ],
  Broadcasting: [
    moduleField("campaignName", "text", true),
    moduleSelect("channel", ["Email", "SMS", "Push", "WhatsApp"]),
    moduleField("audience", "text", true),
    moduleField("scheduledAt", "datetime-local"),
    moduleStatus(["Draft", "Scheduled", "Sending", "Sent", "Failed"], "Draft"),
  ],
  Blogs: [
    moduleField("title", "text", true),
    moduleField("slug", "text", true),
    moduleField("author", "text", true),
    moduleField("category"),
    moduleField("content", "textarea", true),
    moduleField("publishedAt", "date"),
    moduleStatus(["Draft", "Published", "Archived"], "Draft"),
  ],
  "Blog Categories": [
    moduleField("name", "text", true),
    moduleField("slug", "text", true),
    moduleField("description", "textarea"),
    moduleStatus(),
  ],
  "Custom Pages": [
    moduleField("title", "text", true),
    moduleField("slug", "text", true),
    moduleField("content", "textarea", true),
    moduleStatus(["Draft", "Published", "Archived"], "Draft"),
  ],
  "Slider Images": [
    moduleField("title", "text", true),
    moduleField("imageUrl", "url", true),
    moduleField("altText", "text", true),
    moduleField("displayOrder", "number"),
    moduleStatus(),
  ],
  "Promo Banners": [
    moduleField("title", "text", true),
    moduleField("imageUrl", "url", true),
    moduleField("startDate", "date"),
    moduleField("endDate", "date"),
    moduleField("displayOrder", "number"),
    moduleStatus(["Draft", "Scheduled", "Active", "Expired"], "Draft"),
  ],
  "Rate Cards": [
    moduleField("service", "text", true),
    moduleField("city", "text", true),
    moduleField("basePrice", "number", true),
    moduleField("additionalPrice", "number"),
    moduleField("effectiveFrom", "date"),
    moduleStatus(),
  ],
  Coupons: [
    moduleField("code", "text", true),
    moduleSelect("discountType", ["Percentage", "Fixed Amount"]),
    moduleField("discountValue", "number", true),
    moduleField("validFrom", "date", true),
    moduleField("validUntil", "date", true),
    moduleField("usageLimit", "number"),
    moduleStatus(["Draft", "Active", "Expired", "Disabled"], "Draft"),
  ],
  FAQs: [
    moduleField("question", "text", true),
    moduleField("answer", "textarea", true),
    moduleField("category", "text", true),
    moduleField("sortOrder", "number"),
    moduleStatus(),
  ],
  "Roles & Permissions": [
    moduleField("name", "text", true),
    moduleField("description", "textarea"),
    moduleField("permissions", "textarea", true),
    moduleStatus(),
  ],
  Administrators: [
    moduleField("name", "text", true),
    moduleField("email", "email", true),
    moduleSelect("role", ["Owner", "Administrator", "Manager", "Support"]),
    moduleStatus(),
  ],
  "Activity Logs": [
    moduleField("actor", "text", true),
    moduleField("action", "text", true),
    moduleField("entity", "text", true),
    moduleField("timestamp", "datetime-local", true),
    moduleField("details", "textarea"),
  ],
  "Active Sessions": [
    moduleField("user", "text", true),
    moduleField("device", "text", true),
    moduleField("ipAddress", "text"),
    moduleField("lastActive", "datetime-local", true),
    moduleStatus(["Active", "Expired", "Revoked"], "Active"),
  ],
  "Knowledge Base": [
    moduleField("title", "text", true),
    moduleField("category", "text", true),
    moduleField("content", "textarea", true),
    moduleStatus(["Draft", "Published", "Archived"], "Draft"),
  ],
  "Booking Desk": [
    moduleField("bookingId", "text", true),
    moduleField("customer", "text", true),
    moduleField("service", "text", true),
    moduleSelect("priority", ["Low", "Medium", "High", "Urgent"], "Medium"),
    moduleField("assignedTo"),
    moduleStatus(["New", "In Progress", "Resolved", "Closed"], "New"),
  ],
  Dispatch: [
    moduleField("bookingId", "text", true),
    moduleField("provider", "text", true),
    moduleField("vehicle"),
    moduleField("scheduledAt", "datetime-local", true),
    moduleStatus(["Pending", "Assigned", "En Route", "Arrived", "Completed"], "Pending"),
  ],
  "Support Desk": [
    moduleField("ticketId", "text", true),
    moduleField("customer", "text", true),
    moduleField("subject", "text", true),
    moduleSelect("priority", ["Low", "Medium", "High", "Urgent"], "Medium"),
    moduleField("assignedTo"),
    moduleStatus(["Open", "In Progress", "Waiting", "Resolved", "Closed"], "Open"),
  ],
  Concierge: [
    moduleField("customer", "text", true),
    moduleField("request", "textarea", true),
    moduleField("assignedTo"),
    moduleField("scheduledAt", "datetime-local"),
    moduleStatus(["New", "In Progress", "Completed", "Cancelled"], "New"),
  ],
  "Customer Support": [
    moduleField("ticketId", "text", true),
    moduleField("customer", "text", true),
    moduleField("issue", "textarea", true),
    moduleSelect("priority", ["Low", "Medium", "High", "Urgent"], "Medium"),
    moduleField("assignedTo"),
    moduleStatus(["Open", "In Progress", "Waiting", "Resolved", "Closed"], "Open"),
  ],
  "Customer Booking": [
    moduleField("customer", "text", true),
    moduleField("service", "text", true),
    moduleField("desiredDate", "date", true),
    moduleField("desiredTime", "time", true),
    moduleField("city", "text", true),
    moduleStatus(["Requested", "Confirmed", "Completed", "Cancelled"], "Requested"),
  ],
  "Manage Bookings": [
    moduleField("bookingId", "text", true),
    moduleField("customer", "text", true),
    moduleField("service", "text", true),
    moduleField("assignedTo"),
    moduleField("scheduledAt", "datetime-local"),
    moduleStatus(["Pending", "Confirmed", "Assigned", "Ongoing", "Completed", "Cancelled"], "Pending"),
  ],
  "Message Reader": [
    moduleSelect("channel", ["Email", "SMS", "WhatsApp", "In-App"]),
    moduleField("sender", "text", true),
    moduleField("subject", "text", true),
    moduleField("receivedAt", "datetime-local", true),
    moduleField("message", "textarea", true),
    moduleStatus(["Unread", "Read", "Archived"], "Unread"),
  ],
  "Proactive Messages": [
    moduleField("recipient", "text", true),
    moduleSelect("channel", ["SMS", "WhatsApp", "Email", "In-App"]),
    moduleField("message", "textarea", true),
    moduleField("scheduledAt", "datetime-local"),
    moduleStatus(["Draft", "Scheduled", "Sent", "Failed"], "Draft"),
  ],
  "WhatsApp Chats": [
    moduleField("customer", "text", true),
    moduleField("phone", "tel", true),
    moduleField("lastMessage", "textarea"),
    moduleField("lastMessageAt", "datetime-local"),
    moduleStatus(["Open", "Waiting", "Resolved"], "Open"),
  ],
  "Message Log": [
    moduleField("recipient", "text", true),
    moduleSelect("channel", ["Email", "SMS", "WhatsApp", "In-App"]),
    moduleField("message", "textarea", true),
    moduleField("sentAt", "datetime-local"),
    moduleStatus(["Queued", "Sent", "Delivered", "Failed"], "Queued"),
  ],
  "System Support": [
    moduleField("title", "text", true),
    moduleSelect("category", ["Bug", "Access", "Billing", "Other"]),
    moduleField("description", "textarea", true),
    moduleSelect("priority", ["Low", "Medium", "High", "Urgent"], "Medium"),
    moduleStatus(["Open", "In Progress", "Resolved", "Closed"], "Open"),
  ],
  Settings: [
    moduleField("key", "text", true),
    moduleField("value", "textarea", true),
    moduleSelect("type", ["Text", "Number", "Boolean", "URL"]),
    moduleField("updatedAt", "date"),
  ],
};

const emptyModuleData = Object.fromEntries(
  Object.keys(moduleSchemas)
    .filter((page) => page !== "Service Management")
    .map((page) => [page, []])
);
const emptyRemoteData = Object.fromEntries(
  [...new Set([...Object.keys(emptyModuleData), ...CORE_DATA_KEYS])]
    .map((key) => [key, []])
);

const moduleDataKey = (page) => page === "Service Management"
  ? "Services"
  : page === "Low Stock"
    ? "Products"
    : page;

const makeId = (prefix = "AST") =>
  `${prefix}-${Date.now().toString().slice(-7)}`;

function readData(
  storageKey = STORAGE_KEY,
  defaults = { ...emptyModuleData, ...initialData },
) {
  try {
    const saved = localStorage.getItem(storageKey);
    if (!saved) return { ...defaults };

    const parsed = JSON.parse(saved);
    return { ...defaults, ...parsed };
  } catch {
    return { ...defaults };
  }
}

function readWorkspaceData(storageKey, remoteWorkspace) {
  const data = readData(
    storageKey,
    remoteWorkspace ? emptyRemoteData : undefined,
  );
  if (remoteWorkspace) {
    CORE_DATA_KEYS.forEach((key) => {
      data[key] = [];
    });
  }
  return data;
}

function clearWorkspaceCoreCache(storageKey) {
  const saved = localStorage.getItem(storageKey);
  if (!saved) return;

  const cachedData = JSON.parse(saved);
  if (!cachedData || typeof cachedData !== "object" || Array.isArray(cachedData)) {
    throw new Error("Cached workspace data has an invalid format.");
  }

  const hasCachedCoreRecords = CORE_DATA_KEYS.some((key) =>
    Array.isArray(cachedData[key]) && cachedData[key].length > 0
  );
  if (!hasCachedCoreRecords) return;

  CORE_DATA_KEYS.forEach((key) => {
    delete cachedData[key];
  });
  localStorage.setItem(storageKey, JSON.stringify(cachedData));
}

function readDashboardTargets(storageKey) {
  const emptyTargets = { bookings: 0, revenue: 0 };

  try {
    const saved = localStorage.getItem(storageKey);
    if (!saved) return emptyTargets;

    const parsed = JSON.parse(saved);
    if (!parsed || typeof parsed !== "object") return emptyTargets;

    const getTarget = (value) => {
      const target = Number(value);
      return Number.isSafeInteger(target) && target > 0 ? target : 0;
    };

    return {
      bookings: getTarget(parsed.bookings),
      revenue: getTarget(parsed.revenue),
    };
  } catch {
    return emptyTargets;
  }
}

function readTheme(storageKey) {
  try {
    const savedTheme = localStorage.getItem(storageKey);
    if (savedTheme === "dark") return true;
    if (savedTheme === "light") return false;
    return true;
  } catch {
    return true;
  }
}

function Status({ value }) {
  const status = String(value || "Pending").toLowerCase();

  const type = [
    "active", "completed", "success", "paid", "delivered",
    "resolved", "published", "connected", "available"
  ].includes(status)
    ? "success"
    : [
      "pending", "processing", "ongoing", "busy",
      "confirmed", "assigned", "in progress"
    ].includes(status)
      ? "warning"
      : [
        "cancelled", "inactive", "failed", "unavailable",
        "rejected", "not connected", "unpaid"
      ].includes(status)
        ? "danger"
        : "neutral";

  return <span className={`status status-${type}`}>{value || "Pending"}</span>;
}

function IconButton({ icon: Icon, onClick, title, danger = false }) {
  return (
    <button
      className={`icon-button ${danger ? "danger" : ""}`}
      onClick={onClick}
      title={title}
      type="button"
    >
      <Icon size={16} />
    </button>
  );
}

function Modal({ title, children, onClose, onSave, saveLabel = "Save" }) {
  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal" onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>{title}</h3>
          <IconButton icon={X} onClick={onClose} title="Close" />
        </div>

        <div className="modal-body">{children}</div>

        <div className="modal-foot">
          <button className="btn btn-light" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={onSave}>
            <Check size={16} /> {saveLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

function AnalyticsChart({
  title,
  subtitle,
  labels,
  values,
  color = "#159b70",
  prefix = "",
}) {
  const [activePoint, setActivePoint] = useState(null);
  const width = 620;
  const height = 190;
  const padX = 14;
  const padY = 18;
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = Math.max(max - min, 1);

  const points = values.map((value, index) => {
    const x = padX +
      (index / Math.max(values.length - 1, 1)) *
      (width - padX * 2);

    const y = height - padY -
      ((value - min) / range) *
      (height - padY * 2);

    return { x, y };
  });

  const line = points.reduce((path, point, index) => {
    if (index === 0) return `M ${point.x} ${point.y}`;

    const previous = points[index - 1];
    const beforePrevious = points[index - 2] || previous;
    const next = points[index + 1] || point;
    const controlOne = {
      x: previous.x + (point.x - beforePrevious.x) / 6,
      y: previous.y + (point.y - beforePrevious.y) / 6,
    };
    const controlTwo = {
      x: point.x - (next.x - previous.x) / 6,
      y: point.y - (next.y - previous.y) / 6,
    };

    return `${path} C ${controlOne.x} ${controlOne.y}, ${controlTwo.x} ${controlTwo.y}, ${point.x} ${point.y}`;
  }, "");

  const area = `${line} L ${points[points.length - 1]?.x || width} ${height - padY} L ${padX} ${height - padY} Z`;
  const gradientId = `chart-${title.replace(/[^a-z0-9]/gi, "")}`;
  const strokeGradientId = `${gradientId}-stroke`;
  const activeChartPoint = activePoint === null ? null : points[activePoint];
  const tooltipWidth = 116;
  const tooltipX = activeChartPoint
    ? Math.max(0, Math.min(width - tooltipWidth, activeChartPoint.x - tooltipWidth / 2))
    : 0;
  const tooltipY = activeChartPoint
    ? activeChartPoint.y < 58
      ? activeChartPoint.y + 12
      : activeChartPoint.y - 48
    : 0;

  return (
    <section
      className="panel analytics-chart"
      style={{ "--chart-accent": color }}
    >
      <div className="panel-heading">
        <div>
          <h3>{title}</h3>
          <p>{subtitle}</p>
        </div>
        <span className="chart-legend">
          <i style={{ background: color }} />
          {title}
        </span>
      </div>

      <div className="chart-scroll">
        <svg viewBox={`0 0 ${width} ${height}`} className="analytics-svg">
          {[0, 1, 2, 3].map((index) => {
            const y = padY + index * ((height - padY * 2) / 3);
            return (
              <line
                key={index}
                x1={padX}
                y1={y}
                x2={width - padX}
                y2={y}
                className="chart-grid-line"
              />
            );
          })}

          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity=".25" />
              <stop offset="100%" stopColor={color} stopOpacity="0" />
            </linearGradient>
            <linearGradient id={strokeGradientId} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={color} stopOpacity=".72" />
              <stop offset="55%" stopColor={color} />
              <stop offset="100%" stopColor={color} stopOpacity=".78" />
            </linearGradient>
          </defs>

          <path className="chart-area" d={area} fill={`url(#${gradientId})`} />
          <path
            className="chart-line"
            d={line}
            fill="none"
            stroke={`url(#${strokeGradientId})`}
            strokeWidth="3"
            pathLength="1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {activeChartPoint && (
            <line
              className="chart-tooltip-guide"
              x1={activeChartPoint.x}
              y1={padY}
              x2={activeChartPoint.x}
              y2={activeChartPoint.y}
              stroke={color}
            />
          )}

          {points.map((point, index) => (
            <circle
              key={index}
              cx={point.x}
              cy={point.y}
              r={activePoint === index ? 6 : 4}
              fill={color}
              stroke="var(--panel)"
              strokeWidth="2"
              className="chart-point"
              role="img"
              tabIndex={0}
              focusable="true"
              aria-label={`${labels[index]}: ${prefix}${Number(values[index]).toLocaleString("en-IN")}`}
              onPointerEnter={() => setActivePoint(index)}
              onPointerLeave={() => setActivePoint(null)}
              onFocus={() => setActivePoint(index)}
              onBlur={() => setActivePoint(null)}
            />
          ))}

          {activeChartPoint && (
            <g className="chart-tooltip" aria-hidden="true" pointerEvents="none">
              <rect
                x={tooltipX}
                y={tooltipY}
                width={tooltipWidth}
                height="40"
                rx="9"
                stroke={color}
              />
              <circle
                cx={tooltipX + 13}
                cy={tooltipY + 13}
                r="3"
                fill={color}
              />
              <text
                className="chart-tooltip-label"
                x={tooltipX + 22}
                y={tooltipY + 16}
              >
                {labels[activePoint]}
              </text>
              <text
                className="chart-tooltip-value"
                x={tooltipX + 12}
                y={tooltipY + 32}
              >
                {prefix}{Number(values[activePoint]).toLocaleString("en-IN")}
              </text>
            </g>
          )}
        </svg>
      </div>

      <div className="chart-labels">
        {labels.map((label, index) => <span key={index}>{label}</span>)}
      </div>

      <div className="chart-values">
        {prefix}
        {Math.round(values.reduce((sum, value) => sum + value, 0)).toLocaleString("en-IN")}
        <small>Total in selected period</small>
      </div>
    </section>
  );
}

function AnalyticsProgress({ label, value, total, color = "#159b70" }) {
  const percentage = total > 0
    ? Math.min(100, Math.round((value / total) * 100))
    : 0;

  return (
    <div className="analytics-progress">
      <div className="analytics-progress-top">
        <span>{label}</span>
        <b>{value} <small>({percentage}%)</small></b>
      </div>
      <div className="analytics-progress-track">
        <div
          className="analytics-progress-fill"
          style={{ width: `${percentage}%`, background: color }}
        />
      </div>
    </div>
  );
}

const bookingStatuses = [
  "Pending",
  "Confirmed",
  "Assigned",
  "Ongoing",
  "Completed",
  "Cancelled",
];

function getTimelineTime() {
  return new Date().toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function App() {
  const auth = useAuth();

  return <AppWorkspace key={auth.businessId || "demo"} auth={auth} />;
}

function AppWorkspace({ auth }) {
  const { businessId, businessName, businessRole, canSwitchBusiness } = auth;
  const profileName = auth.isGuest ? "Developer guest" : "Admin";
  const profileRole = auth.isGuest ? "Local sample data" : "Super Admin";
  const profileInitials = auth.isGuest ? "DG" : "AK";
  const reducedMotion = typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [showDashboardWelcome, setShowDashboardWelcome] = useState(
    (auth.isGuest || auth.isAuthenticated) && !reducedMotion
  );
  const storageKey = businessId ? `${STORAGE_KEY}:${businessId}` : STORAGE_KEY;
  const themeStorageKey = `${storageKey}:theme-v2`;
  const dashboardTargetsStorageKey = `${storageKey}:dashboard-targets`;
  const remoteWorkspace = Boolean(businessId && isSupabaseConfigured);
  const [data, setData] = useState(() => readWorkspaceData(storageKey, remoteWorkspace));
  const [coreDataState, setCoreDataState] = useState({
    businessId: remoteWorkspace ? businessId : null,
    status: remoteWorkspace ? "loading" : "demo",
    error: "",
  });
  const coreDataStatus = !remoteWorkspace
    ? "demo"
    : coreDataState.businessId === businessId
      ? coreDataState.status
      : "loading";
  const coreDataError = coreDataState.businessId === businessId
    ? coreDataState.error
    : "";
  const [dashboardTargets, setDashboardTargets] = useState(
    () => readDashboardTargets(dashboardTargetsStorageKey)
  );
  const [targetDraft, setTargetDraft] = useState(() => {
    const savedTargets = readDashboardTargets(dashboardTargetsStorageKey);
    return {
      bookings: savedTargets.bookings ? String(savedTargets.bookings) : "",
      revenue: savedTargets.revenue ? String(savedTargets.revenue) : "",
    };
  });
  const [targetError, setTargetError] = useState("");
  const [page, setPage] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [pageNumber, setPageNumber] = useState(1);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [toast, setToast] = useState("");
  const [dark, setDark] = useState(() => readTheme(themeStorageKey));
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [cart, setCart] = useState([]);
  const [dashboardRange, setDashboardRange] = useState("7");

  // Booking management state
  const [bookingSearch, setBookingSearch] = useState("");
  const [bookingStatusFilter, setBookingStatusFilter] = useState("All");
  const [bookingServiceFilter, setBookingServiceFilter] = useState("All");
  const [bookingCityFilter, setBookingCityFilter] = useState("All");
  const [bookingDateFilter, setBookingDateFilter] = useState("");
  const [bookingDetail, setBookingDetail] = useState(null);
  const [assignmentBooking, setAssignmentBooking] = useState(null);
  const [assignmentProvider, setAssignmentProvider] = useState("");
  const [bookingEdit, setBookingEdit] = useState(null);
  const [bookingEditForm, setBookingEditForm] = useState({});
  const [expandedGroups, setExpandedGroups] = useState(
    Object.fromEntries(navigation.map((group) => [group.title, true]))
  );

  const refreshCoreData = useCallback(async () => {
    if (!remoteWorkspace) return null;
    const coreData = await loadCoreData(businessId, businessRole);
    setData((current) => ({ ...current, ...coreData }));
    return coreData;
  }, [businessId, businessRole, remoteWorkspace]);

  useEffect(() => {
    if (!showDashboardWelcome) return undefined;
    const timer = window.setTimeout(() => setShowDashboardWelcome(false), 1800);
    return () => window.clearTimeout(timer);
  }, [showDashboardWelcome]);

  useEffect(() => {
    if (!remoteWorkspace) return undefined;

    let active = true;
    const cacheCleanup = Promise.resolve()
      .then(() => {
        clearWorkspaceCoreCache(storageKey);
        return null;
      })
      .catch((error) => error);

    Promise.all([cacheCleanup, loadCoreData(businessId, businessRole)])
      .then(([cacheError, coreData]) => {
        if (!active) return;
        setData((current) => ({ ...current, ...coreData }));
        setCoreDataState({
          businessId,
          status: "ready",
          error: cacheError
            ? `Core records loaded, but browser cache cleanup failed: ${cacheError instanceof Error ? cacheError.message : "Unknown error"}`
            : "",
        });
      })
      .catch((error) => {
        if (!active) return;
        setCoreDataState({
          businessId,
          status: "error",
          error: error instanceof Error
            ? error.message
            : "Could not load business data from Supabase.",
        });
      });

    return () => {
      active = false;
    };
  }, [businessId, businessRole, remoteWorkspace, storageKey]);

  useEffect(() => {
    const dataToPersist = remoteWorkspace
      ? Object.fromEntries(
          Object.entries(data).filter(([key]) => !CORE_DATA_KEYS.includes(key))
        )
      : data;
    localStorage.setItem(storageKey, JSON.stringify(dataToPersist));
  }, [data, remoteWorkspace, storageKey]);

  useEffect(() => {
    if (dashboardTargets.bookings && dashboardTargets.revenue) {
      localStorage.setItem(
        dashboardTargetsStorageKey,
        JSON.stringify(dashboardTargets)
      );
    } else {
      localStorage.removeItem(dashboardTargetsStorageKey);
    }
  }, [dashboardTargets, dashboardTargetsStorageKey]);

  useEffect(() => {
    localStorage.setItem(themeStorageKey, dark ? "dark" : "light");
  }, [dark, themeStorageKey]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  const navigateToPage = (nextPage) => {
    setPage(nextPage);
    setSearch("");
    setFilter("All");
    setPageNumber(1);
    setSelectedRow(null);
    setBookingSearch("");
    setBookingStatusFilter("All");
    setBookingServiceFilter("All");
    setBookingCityFilter("All");
    setBookingDateFilter("");
    setBookingDetail(null);
  };
  const notify = (message) => setToast(message);
  const handleSignOut = async () => {
    const error = await auth.signOut();
    if (error) notify(`Sign out failed: ${error.message}`);
  };
  const saveDashboardTargets = (event) => {
    event.preventDefault();
    const bookings = Number(targetDraft.bookings);
    const revenue = Number(targetDraft.revenue);

    if (
      !Number.isSafeInteger(bookings) ||
      bookings <= 0 ||
      !Number.isSafeInteger(revenue) ||
      revenue <= 0
    ) {
      setTargetError("Enter a whole-number target greater than zero for both goals.");
      return;
    }

    setDashboardTargets({ bookings, revenue });
    setTargetDraft({ bookings: String(bookings), revenue: String(revenue) });
    setTargetError("");
    notify("Monthly targets saved on this browser");
  };
  const dataKey = moduleDataKey(page);
  const sourceRows = data[dataKey] || EMPTY_RECORDS;
  const rows = page === "Low Stock"
    ? sourceRows.filter((item) =>
        item.status === "Active" && Number(item.stock) <= 5
      )
    : sourceRows;
  const notificationItems = [
    {
      label: `${(data.Bookings || []).filter((item) => item.status === "Pending").length} bookings need review`,
      icon: Clock,
      page: "Bookings",
      count: (data.Bookings || []).filter((item) => item.status === "Pending").length,
    },
    {
      label: `${(data.Products || []).filter((item) => item.status === "Active" && Number(item.stock) <= 5).length} products are low on stock`,
      icon: Package,
      page: "Products",
      count: (data.Products || []).filter((item) => item.status === "Active" && Number(item.stock) <= 5).length,
    },
    {
      label: `${(data.Complaints || []).filter((item) => ["Open", "Pending", "In Progress"].includes(item.status)).length} complaints are open`,
      icon: AlertCircle,
      page: "Complaints",
      count: (data.Complaints || []).filter((item) => ["Open", "Pending", "In Progress"].includes(item.status)).length,
    },
  ].filter((item) => item.count > 0);
  const notificationCount = notificationItems.reduce((sum, item) => sum + item.count, 0);

  const filteredRows = useMemo(() => {
    return rows.filter((row) => {
      const text = Object.values(row).join(" ").toLowerCase();
      const matchesSearch = text.includes(search.toLowerCase());
      const status = String(row.status || "").toLowerCase();
      const matchesFilter = filter === "All" || status === filter.toLowerCase();
      return matchesSearch && matchesFilter;
    });
  }, [rows, search, filter]);

  const pageSize = 8;
  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const paginatedRows = filteredRows.slice(
    (pageNumber - 1) * pageSize,
    pageNumber * pageSize
  );

  const columns = rows.length
    ? Object.keys(rows[0])
    : (moduleSchemas[page] || (page === "Low Stock" ? moduleSchemas.Products : []))
        .map((field) => field.key);
  const title = titles[page] || page;

  const changeBookingStatus = async (booking, nextStatus) => {
    if (!booking || !nextStatus) return;

    if (booking.status === "Cancelled" || booking.status === "Completed") {
      notify("This booking is already closed.");
      return;
    }

    if (remoteWorkspace) {
      try {
        await updateCoreBookingStatus(businessId, booking.id, nextStatus);
        const refreshed = await refreshCoreData();
        const updatedBooking = refreshed.Bookings.find((item) => item.id === booking.id);
        if (bookingDetail?.id === booking.id && updatedBooking) {
          setBookingDetail(updatedBooking);
        }
        notify(`Booking ${booking.id} updated to ${nextStatus}`);
      } catch (error) {
        notify(`Booking update failed: ${error instanceof Error ? error.message : "Unknown error"}`);
      }
      return;
    }

    const updated = {
      ...booking,
      status: nextStatus,
      timeline: [
        ...(booking.timeline || []),
        {
          label: `Status changed to ${nextStatus}`,
          detail: `Booking status updated by administrator.`,
          time: getTimelineTime(),
          date: new Date().toLocaleDateString("en-IN"),
        },
      ],
    };

    setData((old) => ({
      ...old,
      Bookings: (old.Bookings || []).map((item) =>
        item.id === booking.id ? updated : item
      ),
    }));

    setBookingDetail(updated);
    notify(`Booking ${booking.id} updated to ${nextStatus}`);
  };

  const assignProvider = async () => {
    if (!assignmentBooking || !assignmentProvider) {
      notify("Please select a provider.");
      return;
    }

    const provider = (data.Providers || []).find(
      (item) => item.id === assignmentProvider
    );

    if (!provider) {
      notify("Provider not found.");
      return;
    }

    if (provider.status !== "Active") {
      notify("This provider is inactive.");
      return;
    }

    if (remoteWorkspace) {
      try {
        await assignCoreBookingProvider(
          businessId,
          assignmentBooking,
          assignmentProvider,
          provider.status === "Active",
        );
        const refreshed = await refreshCoreData();
        const updatedBooking = refreshed.Bookings.find(
          (item) => item.id === assignmentBooking.id
        );
        if (bookingDetail?.id === assignmentBooking.id && updatedBooking) {
          setBookingDetail(updatedBooking);
        }
        setAssignmentBooking(null);
        setAssignmentProvider("");
        notify(`${provider.name} assigned successfully`);
      } catch (error) {
        notify(`Provider assignment failed: ${error instanceof Error ? error.message : "Unknown error"}`);
      }
      return;
    }

    const updated = {
      ...assignmentBooking,
      provider: provider.name,
      status: "Assigned",
      timeline: [
        ...(assignmentBooking.timeline || []),
        {
          label: "Provider assigned",
          detail: `${provider.name} assigned by administrator.`,
          time: getTimelineTime(),
          date: new Date().toLocaleDateString("en-IN"),
        },
      ],
    };

    setData((old) => ({
      ...old,
      Bookings: (old.Bookings || []).map((item) =>
        item.id === assignmentBooking.id ? updated : item
      ),
    }));

    if (bookingDetail?.id === updated.id) setBookingDetail(updated);

    setAssignmentBooking(null);
    setAssignmentProvider("");
    notify(`${provider.name} assigned successfully`);
  };

  const openBookingEdit = (booking) => {
    setBookingEdit(booking);
    setBookingEditForm({ ...booking });
  };

  const saveBookingEdit = async () => {
    if (!bookingEditForm.customer || !bookingEditForm.service || !bookingEditForm.date) {
      notify("Customer, service and date are required.");
      return;
    }

    if (remoteWorkspace) {
      try {
        await editCoreBooking(
          businessId,
          bookingEdit,
          bookingEditForm,
          data.Services || [],
          data.Providers || [],
        );
        const refreshed = await refreshCoreData();
        const updatedBooking = refreshed.Bookings.find(
          (item) => item.id === bookingEdit.id
        );
        setBookingEdit(null);
        if (bookingDetail?.id === bookingEdit.id && updatedBooking) {
          setBookingDetail(updatedBooking);
        }
        notify("Booking details updated");
      } catch (error) {
        notify(`Booking update failed: ${error instanceof Error ? error.message : "Unknown error"}`);
      }
      return;
    }

    const updated = {
      ...bookingEditForm,
      amount: Number(bookingEditForm.amount || 0),
      timeline: [
        ...(bookingEdit.timeline || []),
        {
          label: "Booking details updated",
          detail: "Booking information edited by administrator.",
          time: getTimelineTime(),
          date: new Date().toLocaleDateString("en-IN"),
        },
      ],
    };

    setData((old) => ({
      ...old,
      Bookings: (old.Bookings || []).map((item) =>
        item.id === bookingEdit.id ? updated : item
      ),
    }));

    if (bookingDetail?.id === updated.id) setBookingDetail(updated);

    setBookingEdit(null);
    notify("Booking details updated");
  };

  const openAdd = () => {
    const schema = moduleSchemas[page] ||
      (page === "Low Stock" ? moduleSchemas.Products : null);
    setForm(schema
      ? Object.fromEntries(schema.map((field) => [
          field.key,
          field.defaultValue ?? "",
        ]))
      : {});
    setModal({ mode: "add" });
  };

  const openEdit = (row) => {
    setForm({ ...row });
    setModal({ mode: "edit", row });
  };

  const saveRecord = async () => {
    const schema = moduleSchemas[page] ||
      (page === "Low Stock" ? moduleSchemas.Products : null);
    const missingRequiredField = schema?.some((field) =>
      field.required && !String(form[field.key] ?? "").trim()
    );

    if (missingRequiredField || (!schema &&
      !form.name &&
      !form.customer &&
      !form.provider &&
      !form.city &&
      !form.subject
    )) {
      notify("Please enter the required details");
      return;
    }

    const record = { ...form };
    schema?.forEach((field) => {
      if (field.type === "number" && record[field.key] !== "") {
        record[field.key] = Number(record[field.key]);
      }
    });

    if (
      remoteWorkspace &&
      ["Users", "Providers", "Service Management"].includes(page)
    ) {
      try {
        const saved = await saveCoreRecord(
          page,
          businessId,
          record,
          modal.mode === "edit" ? modal.row.id : null,
        );
        setData((old) => {
          const current = old[dataKey] || [];
          const previous = current.find((item) => item.id === saved.id);
          const savedRecord = page === "Service Management" && previous
            ? { ...saved, bookings: previous.bookings }
            : saved;
          const list = modal.mode === "edit"
            ? current.map((item) => item.id === saved.id ? savedRecord : item)
            : [savedRecord, ...current];
          return { ...old, [dataKey]: list };
        });
        setModal(null);
        notify(modal.mode === "edit" ? "Record updated in Supabase" : "Record added to Supabase");
      } catch (error) {
        notify(`Save failed: ${error instanceof Error ? error.message : "Unknown error"}`);
      }
      return;
    }

    const list = [...(data[dataKey] || [])];

    if (modal.mode === "edit") {
      const index = list.findIndex((item) => item.id === modal.row.id);
      if (index >= 0) list[index] = record;
    } else {
      list.unshift({
        id: makeId(page.slice(0, 3).toUpperCase()),
        ...record,
        ...(record.status ? {} : { status: "Active" }),
      });
    }

    setData((old) => ({ ...old, [dataKey]: list }));
    setModal(null);
    notify(modal.mode === "edit" ? "Record updated" : "New record added");
  };

  const deleteRecord = async (row) => {
    if (!window.confirm(`Delete ${row.name || row.customer || row.id}?`)) return;

    if (
      remoteWorkspace &&
      ["Users", "Providers", "Service Management"].includes(page)
    ) {
      try {
        await deactivateCoreRecord(page, businessId, row.id);
        setData((old) => ({
          ...old,
          [dataKey]: (old[dataKey] || []).map((item) =>
            item.id === row.id ? { ...item, status: "Inactive" } : item
          ),
        }));
        notify("Record deactivated in Supabase");
      } catch (error) {
        notify(`Could not deactivate record: ${error instanceof Error ? error.message : "Unknown error"}`);
      }
      return;
    }

    setData((old) => ({
      ...old,
      [dataKey]: (old[dataKey] || []).filter((item) => item.id !== row.id),
    }));

    notify("Record deleted");
  };

  const exportRowsCSV = (exportRows, fileName) => {
    if (!exportRows.length) {
      notify("No records to export");
      return;
    }

    const headers = Object.keys(exportRows[0]);
    const csv = [
      headers.join(","),
      ...exportRows.map((row) =>
        headers.map((header) =>
          `"${String(
            Array.isArray(row[header]) ? JSON.stringify(row[header]) : row[header] ?? ""
          ).replaceAll('"', '""')}"`
        ).join(",")
      ),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();

    window.setTimeout(() => URL.revokeObjectURL(url), 0);
    notify("CSV exported");
  };

  const exportCSV = () => {
    exportRowsCSV(
      filteredRows,
      `${page.toLowerCase().replaceAll(" ", "-")}.csv`
    );
  };

  const addToCart = (service) => {
    setCart((old) => [...old, service]);
    notify(`${service.name} added to cart`);
  };

  const cartTotal = cart.reduce(
    (sum, item) => sum + Number(item.price || 0),
    0
  );

  /* ADVANCED BOOKING MANAGEMENT */

  const allBookings = data.Bookings || [];
  const allProviders = data.Providers || [];

  const bookingServices = [
    ...new Set(allBookings.map((booking) => booking.service).filter(Boolean)),
  ];

  const bookingCities = [
    ...new Set(allBookings.map((booking) => booking.city).filter(Boolean)),
  ];

  const filteredBookings = allBookings.filter((booking) => {
    const query = bookingSearch.toLowerCase();

    const searchable = [
      booking.id,
      booking.customer,
      booking.phone,
      booking.service,
      booking.provider,
      booking.city,
      booking.address,
    ].join(" ").toLowerCase();

    const matchesSearch = searchable.includes(query);
    const matchesStatus =
      bookingStatusFilter === "All" || booking.status === bookingStatusFilter;
    const matchesService =
      bookingServiceFilter === "All" || booking.service === bookingServiceFilter;
    const matchesCity =
      bookingCityFilter === "All" || booking.city === bookingCityFilter;
    const matchesDate =
      !bookingDateFilter || booking.date === bookingDateFilter;

    return (
      matchesSearch &&
      matchesStatus &&
      matchesService &&
      matchesCity &&
      matchesDate
    );
  });

  const bookingCounts = {
    total: allBookings.length,
    pending: allBookings.filter((item) => item.status === "Pending").length,
    active: allBookings.filter((item) =>
      ["Confirmed", "Assigned", "Ongoing"].includes(item.status)
    ).length,
    completed: allBookings.filter((item) => item.status === "Completed").length,
    cancelled: allBookings.filter((item) => item.status === "Cancelled").length,
  };

  const resetBookingFilters = () => {
    setBookingSearch("");
    setBookingStatusFilter("All");
    setBookingServiceFilter("All");
    setBookingCityFilter("All");
    setBookingDateFilter("");
  };

  const renderBookingDetail = () => {
    if (!bookingDetail) return null;

    const currentBooking = allBookings.find(
      (item) => item.id === bookingDetail.id
    ) || bookingDetail;

    return (
      <div
        className="modal-backdrop"
        onMouseDown={() => setBookingDetail(null)}
      >
        <div
          className="modal detail-modal booking-detail-modal"
          onMouseDown={(event) => event.stopPropagation()}
        >
          <div className="modal-head">
            <div>
              <h3>Booking Details</h3>
              <small>{currentBooking.id}</small>
            </div>
            <IconButton
              icon={X}
              title="Close"
              onClick={() => setBookingDetail(null)}
            />
          </div>

          <div className="modal-body">
            <div className="booking-detail-top">
              <div>
                <span className="detail-label">Booking status</span>
                <Status value={currentBooking.status} />
              </div>

              <div className="booking-detail-price">
                <small>Booking amount</small>
                <h2>₹{Number(currentBooking.amount || 0).toLocaleString("en-IN")}</h2>
              </div>
            </div>

            <div className="booking-detail-grid">
              <section className="booking-detail-card">
                <h4><User size={16} /> Customer information</h4>
                <p><b>{currentBooking.customer || "—"}</b></p>
                <p><Phone size={14} /> {currentBooking.phone || "Not provided"}</p>
                <p><Mail size={14} /> {currentBooking.email || "Not provided"}</p>
                <p><MapPinned size={14} /> {currentBooking.address || "Address not provided"}</p>
                <p><MapPin size={14} /> {currentBooking.city || "City not provided"}</p>
              </section>

              <section className="booking-detail-card">
                <h4><ClipboardCheck size={16} /> Service information</h4>
                <p><b>{currentBooking.service || "—"}</b></p>
                <p><CalendarDays size={14} /> {currentBooking.date || "—"}</p>
                <p><Clock size={14} /> {currentBooking.time || "Time not set"}</p>
                <p><UserRoundCheck size={14} /> {currentBooking.provider || "Unassigned"}</p>
                <p><PaymentIcon size={14} /> {currentBooking.paymentMethod || "Not specified"}</p>
                <p><Status value={currentBooking.paymentStatus || "Unpaid"} /></p>
              </section>
            </div>

            <section className="booking-detail-card booking-notes">
              <h4><FileText size={16} /> Booking notes</h4>
              <p>{currentBooking.notes || "No additional notes."}</p>
            </section>

            <section className="booking-detail-card">
              <div className="panel-heading">
                <div>
                  <h4><History size={16} /> Booking activity timeline</h4>
                  <p>Recorded booking updates</p>
                </div>
              </div>

              <div className="booking-timeline">
                {(currentBooking.timeline || []).map((event, index) => (
                  <div className="timeline-item" key={`${event.label}-${index}`}>
                    <div className="timeline-marker" />
                    <div>
                      <b>{event.label}</b>
                      <p>{event.detail}</p>
                      <small>{event.date || currentBooking.date} · {event.time}</small>
                    </div>
                  </div>
                ))}

                {!(currentBooking.timeline || []).length && (
                  <p className="analytics-empty">No activity recorded yet.</p>
                )}
              </div>
            </section>

            <section className="booking-detail-card">
              <h4><Activity size={16} /> Update booking status</h4>
              <div className="booking-status-actions">
                {bookingStatuses.map((status) => (
                  <button
                    key={status}
                    className={`btn ${
                      currentBooking.status === status ? "btn-primary" : "btn-light"
                    }`}
                    disabled={
                      currentBooking.status === status ||
                      currentBooking.status === "Completed" ||
                      currentBooking.status === "Cancelled"
                    }
                    onClick={() => changeBookingStatus(currentBooking, status)}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </section>
          </div>

          <div className="modal-foot booking-detail-actions">
            <button
              className="btn btn-light"
              onClick={() => {
                setBookingDetail(null);
                openBookingEdit(currentBooking);
              }}
            >
              <Pencil size={15} /> Edit booking
            </button>

            <button
              className="btn btn-primary"
              onClick={() => {
                setAssignmentBooking(currentBooking);
                setAssignmentProvider(
                  allProviders.find((provider) => provider.name === currentBooking.provider)?.id || ""
                );
              }}
            >
              <UserCheck size={15} /> Assign provider
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderBookings = () => (
    <>
      <div className="page-heading">
        <div>
          <h2>Booking Management</h2>
          <p>Manage customer bookings, providers, service status and payments.</p>
        </div>

        <div className="heading-actions">
          <button
            className="btn btn-light"
            onClick={() => exportRowsCSV(
              filteredBookings,
              "astra-bookings.csv"
            )}
          >
            <Download size={16} /> Export
          </button>

          <button
            className="btn btn-light"
            onClick={resetBookingFilters}
          >
            <RotateCcw size={16} /> Reset filters
          </button>

          <button
            className="btn btn-primary"
            onClick={() => navigateToPage("POS Booking")}
          >
            <Plus size={16} /> Create Booking
          </button>
        </div>
      </div>

      <div className="booking-stats-grid">
        {[
          ["Total Bookings", bookingCounts.total, CalendarDays, "all"],
          ["Pending", bookingCounts.pending, Clock, "pending"],
          ["Active Jobs", bookingCounts.active, Activity, "active"],
          ["Completed", bookingCounts.completed, CircleCheck, "completed"],
          ["Cancelled", bookingCounts.cancelled, AlertCircle, "cancelled"],
        ].map(([label, value, Icon, key]) => (
          <button
            className={`booking-stat-card ${bookingStatusFilter === key ? "selected" : ""}`}
            key={label}
            onClick={() => {
              if (key === "all") setBookingStatusFilter("All");
              else if (key === "active") setBookingStatusFilter("Assigned");
              else setBookingStatusFilter(key[0].toUpperCase() + key.slice(1));
            }}
          >
            <div className="booking-stat-icon"><Icon size={19} /></div>
            <span>{label}</span>
            <b>{value}</b>
          </button>
        ))}
      </div>

      <section className="panel booking-filter-panel">
        <div className="panel-heading">
          <div>
            <h3><SlidersHorizontal size={17} /> Booking Filters</h3>
            <p>Find bookings using the filters below.</p>
          </div>
          <span>{filteredBookings.length} results</span>
        </div>

        <div className="booking-filters">
          <div className="search-box">
            <Search size={17} />
            <input
              placeholder="Search ID, customer, phone, provider..."
              value={bookingSearch}
              onChange={(event) => setBookingSearch(event.target.value)}
            />
          </div>

          <select
            value={bookingStatusFilter}
            onChange={(event) => setBookingStatusFilter(event.target.value)}
          >
            <option value="All">All statuses</option>
            {bookingStatuses.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>

          <select
            value={bookingServiceFilter}
            onChange={(event) => setBookingServiceFilter(event.target.value)}
          >
            <option value="All">All services</option>
            {bookingServices.map((service) => (
              <option key={service}>{service}</option>
            ))}
          </select>

          <select
            value={bookingCityFilter}
            onChange={(event) => setBookingCityFilter(event.target.value)}
          >
            <option value="All">All cities</option>
            {bookingCities.map((city) => (
              <option key={city}>{city}</option>
            ))}
          </select>

          <input
            type="date"
            value={bookingDateFilter}
            onChange={(event) => setBookingDateFilter(event.target.value)}
            aria-label="Filter by booking date"
          />
        </div>
      </section>

      <section className="panel table-panel">
        <div className="table-summary">
          <div>
            <b>All Bookings</b>
            <span>Booking records and service assignments</span>
          </div>
          <span>{filteredBookings.length} records found</span>
        </div>

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>BOOKING ID</th>
                <th>CUSTOMER</th>
                <th>SERVICE</th>
                <th>PROVIDER</th>
                <th>CITY</th>
                <th>DATE / TIME</th>
                <th>AMOUNT</th>
                <th>PAYMENT</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filteredBookings.map((booking) => (
                <tr key={booking.id}>
                  <td><b>{booking.id}</b></td>
                  <td>
                    <b>{booking.customer}</b>
                    <small className="table-subtext">{booking.phone || "No phone"}</small>
                  </td>
                  <td>{booking.service}</td>
                  <td>
                    {booking.provider === "Unassigned" ? (
                      <span className="unassigned-text">Unassigned</span>
                    ) : booking.provider}
                  </td>
                  <td>{booking.city || "—"}</td>
                  <td>
                    {booking.date}
                    <small className="table-subtext">{booking.time || "—"}</small>
                  </td>
                  <td>₹{Number(booking.amount || 0).toLocaleString("en-IN")}</td>
                  <td><Status value={booking.paymentStatus || "Unpaid"} /></td>
                  <td><Status value={booking.status} /></td>
                  <td>
                    <div className="row-actions">
                      <IconButton
                        icon={Eye}
                        title="View booking"
                        onClick={() => setBookingDetail(booking)}
                      />
                      <IconButton
                        icon={UserCheck}
                        title="Assign provider"
                        onClick={() => {
                          setAssignmentBooking(booking);
                          setAssignmentProvider(
                            allProviders.find((provider) => provider.name === booking.provider)?.id || ""
                          );
                        }}
                      />
                      <IconButton
                        icon={Pencil}
                        title="Edit booking"
                        onClick={() => openBookingEdit(booking)}
                      />
                    </div>
                  </td>
                </tr>
              ))}

              {!filteredBookings.length && (
                <tr>
                  <td colSpan="10" className="no-results">
                    No bookings match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {renderBookingDetail()}

      {assignmentBooking && (
        <Modal
          title={`Assign Provider · ${assignmentBooking.id}`}
          onClose={() => setAssignmentBooking(null)}
          onSave={assignProvider}
          saveLabel="Assign Provider"
        >
          <div className="assignment-summary">
            <b>{assignmentBooking.customer}</b>
            <span>{assignmentBooking.service} · {assignmentBooking.city || "City not set"}</span>
          </div>

          <label className="form-field-label">
            Select service provider
            <select
              value={assignmentProvider}
              onChange={(event) => setAssignmentProvider(event.target.value)}
            >
              <option value="">Choose provider</option>
              {allProviders
                .filter((provider) => provider.status === "Active")
                .map((provider) => (
                  <option key={provider.id} value={provider.id}>
                    {provider.name} · {provider.service} · {provider.availability}
                  </option>
                ))}
            </select>
          </label>

          <p className="form-hint">
            Only active providers are available in this demo assignment list.
          </p>
        </Modal>
      )}

      {bookingEdit && (
        <Modal
          title={`Edit Booking · ${bookingEdit.id}`}
          onClose={() => setBookingEdit(null)}
          onSave={saveBookingEdit}
        >
          <div className="form-grid">
            {[
              ["customer", "Customer Name"],
              ["phone", "Phone Number"],
              ["email", "Email"],
              ["service", "Service"],
              ["provider", "Provider"],
              ["city", "City"],
              ["address", "Address"],
              ["date", "Booking Date"],
              ["time", "Booking Time"],
              ["amount", "Amount"],
              ["paymentMethod", "Payment Method"],
              ["paymentStatus", "Payment Status"],
              ["status", "Booking Status"],
              ["notes", "Notes"],
            ].map(([key, label]) => (
              <label key={key}>
                {label}
                {key === "status" ? (
                  <select
                    value={bookingEditForm[key] || "Pending"}
                    onChange={(event) =>
                      setBookingEditForm((old) => ({
                        ...old,
                        [key]: event.target.value,
                      }))
                    }
                  >
                    {bookingStatuses.map((status) => (
                      <option key={status}>{status}</option>
                    ))}
                  </select>
                ) : key === "paymentStatus" ? (
                  <select
                    value={bookingEditForm[key] || "Unpaid"}
                    onChange={(event) =>
                      setBookingEditForm((old) => ({
                        ...old,
                        [key]: event.target.value,
                      }))
                    }
                  >
                    {["Paid", "Unpaid", "Pending", "Refunded"].map((status) => (
                      <option key={status}>{status}</option>
                    ))}
                  </select>
                ) : key === "date" ? (
                  <input
                    type="date"
                    value={bookingEditForm[key] || ""}
                    onChange={(event) =>
                      setBookingEditForm((old) => ({
                        ...old,
                        [key]: event.target.value,
                      }))
                    }
                  />
                ) : key === "amount" ? (
                  <input
                    type="number"
                    value={bookingEditForm[key] ?? ""}
                    onChange={(event) =>
                      setBookingEditForm((old) => ({
                        ...old,
                        [key]: event.target.value,
                      }))
                    }
                  />
                ) : (
                  <input
                    value={bookingEditForm[key] ?? ""}
                    onChange={(event) =>
                      setBookingEditForm((old) => ({
                        ...old,
                        [key]: event.target.value,
                      }))
                    }
                  />
                )}
              </label>
            ))}
          </div>
        </Modal>
      )}
    </>
  );

  /* DASHBOARD */

  const renderDashboard = () => {
    const bookings = data.Bookings || [];
    const payments = remoteWorkspace ? [] : data["Payment History"] || [];
    const providers = data.Providers || [];
    const complaints = remoteWorkspace ? [] : data.Complaints || [];
    const payouts = remoteWorkspace ? [] : data.Payouts || [];
    const products = remoteWorkspace ? [] : data.Products || [];
    const services = data.Services || [];

    const days = Number(dashboardRange);
    const now = new Date();
    const today = new Date(now);
    today.setHours(23, 59, 59, 999);
    const todayStart = new Date(now);
    todayStart.setHours(0, 0, 0, 0);
    const todayKey = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0"),
    ].join("-");

    const startDate = new Date(todayStart);
    startDate.setDate(startDate.getDate() - days + 1);

    const parseRecordDate = (dateValue) => {
      if (!dateValue) return null;
      const date = new Date(`${String(dateValue).slice(0, 10)}T00:00:00`);
      return Number.isNaN(date.getTime()) ? null : date;
    };
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const isInCurrentMonth = (dateValue) => {
      const date = parseRecordDate(dateValue);
      return Boolean(date && date >= monthStart && date <= today);
    };
    const isInRange = (dateValue) => {
      const date = parseRecordDate(dateValue);
      return Boolean(date && date >= startDate && date <= today);
    };
    const previousPeriodStart = new Date(startDate);
    previousPeriodStart.setDate(previousPeriodStart.getDate() - days);
    const isInPreviousRange = (dateValue) => {
      const date = parseRecordDate(dateValue);
      return Boolean(date && date >= previousPeriodStart && date < startDate);
    };
    const isToday = (dateValue) => String(dateValue || "").slice(0, 10) === todayKey;

    const rangeBookings = bookings.filter((booking) => isInRange(booking.date));
    const previousBookings = bookings.filter((booking) => isInPreviousRange(booking.date));
    const rangePayments = payments.filter((payment) => isInRange(payment.date));
    const previousPayments = payments.filter((payment) => isInPreviousRange(payment.date));
    const rangeComplaints = complaints.filter((complaint) => isInRange(complaint.date));
    const currentMonthBookings = bookings.filter((booking) =>
      isInCurrentMonth(booking.date)
    ).length;
    const currentMonthRevenue = remoteWorkspace
      ? bookings
          .filter((booking) =>
            isInCurrentMonth(booking.date) && booking.paymentStatus === "Paid"
          )
          .reduce((sum, booking) => sum + Number(booking.amount || 0), 0)
      : payments
          .filter((payment) =>
            isInCurrentMonth(payment.date) &&
            ["Success", "Paid"].includes(payment.status)
          )
          .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);

    const completed = rangeBookings.filter(
      (booking) => booking.status === "Completed"
    ).length;

    const pending = rangeBookings.filter(
      (booking) => booking.status === "Pending"
    ).length;

    const confirmed = rangeBookings.filter(
      (booking) => booking.status === "Confirmed"
    ).length;
    const assigned = rangeBookings.filter(
      (booking) => booking.status === "Assigned"
    ).length;
    const ongoing = rangeBookings.filter(
      (booking) => ["Ongoing", "In Progress"].includes(booking.status)
    ).length;

    const cancelled = rangeBookings.filter(
      (booking) => booking.status === "Cancelled"
    ).length;

    const successfulPayments = remoteWorkspace
      ? rangeBookings.filter((booking) => booking.paymentStatus === "Paid")
      : rangePayments.filter(
          (payment) => ["Success", "Paid"].includes(payment.status)
        );
    const revenue = successfulPayments
      .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
    const previousSuccessfulPayments = remoteWorkspace
      ? previousBookings.filter((booking) => booking.paymentStatus === "Paid")
      : previousPayments.filter(
          (payment) => ["Success", "Paid"].includes(payment.status)
        );
    const previousRevenue = previousSuccessfulPayments.reduce(
      (sum, payment) => sum + Number(payment.amount || 0),
      0
    );
    const previousPendingBookings = previousBookings.filter(
      (booking) => booking.status === "Pending"
    ).length;

    const activeProviders = providers.filter(
      (provider) => provider.status === "Active"
    ).length;
    const availableProviders = providers.filter(
      (provider) => provider.status === "Active" && provider.availability === "Available"
    ).length;

    const pendingPayments = remoteWorkspace
      ? rangeBookings.filter((booking) =>
          booking.status !== "Cancelled" &&
          ["Pending", "Unpaid"].includes(booking.paymentStatus)
        )
      : rangePayments.filter((payment) =>
          ["Pending", "Processing"].includes(payment.status)
        );

    const pendingPaymentAmount = pendingPayments.reduce(
      (sum, payment) => sum + Number(payment.amount || 0),
      0
    );

    const openComplaints = rangeComplaints.filter((complaint) =>
      ["Open", "Pending", "In Progress"].includes(complaint.status)
    );
    const actionItems = [
      {
        title: "Pending bookings",
        description: "Review requests waiting for confirmation",
        count: bookings.filter((booking) => booking.status === "Pending").length,
        icon: CalendarDays,
        page: "Bookings",
        tone: "warning",
      },
      {
        title: "Unpaid bookings",
        description: "Follow up on outstanding customer payments",
        count: bookings.filter((booking) =>
          booking.status !== "Cancelled" &&
          ["Pending", "Unpaid"].includes(booking.paymentStatus)
        ).length,
        icon: CreditCard,
        page: "Bookings",
        tone: "warning",
      },
      {
        title: "Payouts to review",
        description: "Provider payouts awaiting processing",
        count: payouts.filter((payout) =>
          ["Pending", "Processing"].includes(payout.status)
        ).length,
        icon: Wallet,
        page: "Payouts",
        tone: "warning",
      },
      {
        title: "Open complaints",
        description: "Customer issues still needing resolution",
        count: complaints.filter((complaint) =>
          ["Open", "Pending", "In Progress"].includes(complaint.status)
        ).length,
        icon: AlertCircle,
        page: "Complaints",
        tone: "danger",
      },
      {
        title: "Low-stock products",
        description: "Active products at or below 5 units",
        count: products.filter((product) =>
          product.status === "Active" && Number(product.stock) <= 5
        ).length,
        icon: Package,
        page: "Products",
        tone: "warning",
      },
    ].filter((item) => item.count > 0);
    const todayBookings = bookings.filter((booking) => isToday(booking.date)).length;
    const averageBookingValue = rangeBookings.length
      ? rangeBookings.reduce((sum, booking) => sum + Number(booking.amount || 0), 0) /
        rangeBookings.length
      : 0;
    const previousAverageBookingValue = previousBookings.length
      ? previousBookings.reduce((sum, booking) => sum + Number(booking.amount || 0), 0) /
        previousBookings.length
      : 0;
    const pendingBookingShare = rangeBookings.length
      ? Math.round((pending / rangeBookings.length) * 100)
      : 0;
    const getTrend = (current, previous, lowerIsBetter = false) => {
      const change = previous === 0
        ? null
        : Math.round(((current - previous) / previous) * 100);
      const direction = current > previous
        ? "up"
        : current < previous
          ? "down"
          : "flat";
      const tone = current === previous
        ? "neutral"
        : (lowerIsBetter ? current < previous : current > previous)
          ? "positive"
          : "negative";

      return {
        direction,
        tone,
        label: change === null
          ? current === 0 ? "0%" : "New"
          : `${change > 0 ? "+" : ""}${change}%`,
      };
    };

    const bucketCount = 7;

    const labels = Array.from({ length: bucketCount }, (_, index) => {
      const date = new Date(startDate);
      date.setDate(date.getDate() + Math.floor(index * days / bucketCount));
      return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
      });
    });

    const makeSeries = (records, valueGetter) => {
      const values = Array(bucketCount).fill(0);

      records.forEach((record) => {
        if (!isInRange(record.date)) return;

        const date = parseRecordDate(record.date);
        if (!date) return;
        const offset = Math.floor(
          ((date.getTime() - startDate.getTime()) /
            (days * 24 * 60 * 60 * 1000)) * bucketCount
        );

        const index = Math.max(0, Math.min(bucketCount - 1, offset));
        values[index] += valueGetter(record);
      });

      return values;
    };

    const bookingSeries = makeSeries(rangeBookings, () => 1);

    const revenueSeries = makeSeries(
      successfulPayments,
      (payment) => Number(payment.amount || 0)
    );

    const serviceCounts = services.map((service) => ({
      name: service.name,
      count: rangeBookings.filter((booking) => (
        String(booking.service || "")
          .split(",")
          .some((name) => name.trim().toLowerCase() === String(service.name || "").toLowerCase())
      )).length,
    }));

    const serviceTotal = serviceCounts.reduce(
      (sum, service) => sum + service.count,
      0
    );

    const providerStats = providers
      .map((provider) => ({
        ...provider,
        bookingCount: rangeBookings.filter(
          (booking) => booking.provider === provider.name
        ).length,
        completedCount: rangeBookings.filter(
          (booking) =>
            booking.provider === provider.name &&
            booking.status === "Completed"
        ).length,
      }))
      .sort((a, b) => b.bookingCount - a.bookingCount);

    const recentBookings = [...rangeBookings]
      .sort((a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date))
      .slice(0, 5);
    const recentPayments = [...rangePayments]
      .sort((a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date))
      .slice(0, 5);

    const stats = [
      {
        label: "Bookings in period",
        value: rangeBookings.length,
        icon: CalendarDays,
        detail: `${completed} completed`,
        trend: getTrend(rangeBookings.length, previousBookings.length),
        color: "#087d5a",
        darkColor: "#5de0b0",
      },
      {
        label: "Successful revenue",
        value: `₹${revenue.toLocaleString("en-IN")}`,
        icon: IndianRupee,
        detail: remoteWorkspace
          ? `${successfulPayments.length} bookings marked paid`
          : `${successfulPayments.length} successful transactions`,
        trend: getTrend(revenue, previousRevenue),
        color: "#386bc2",
        darkColor: "#91b6ff",
      },
      {
        label: "Pending Bookings",
        value: pending,
        icon: Clock,
        detail: `${pendingBookingShare}% of bookings in this period`,
        trend: getTrend(pending, previousPendingBookings, true),
        color: "#9a6500",
        darkColor: "#ffd071",
      },
      {
        label: "Today's Bookings",
        value: todayBookings,
        icon: CalendarCheck,
        detail: now.toLocaleDateString("en-IN", {
          weekday: "short",
          day: "numeric",
          month: "short",
        }),
        color: "#7148bb",
        darkColor: "#c6a9ff",
      },
      {
        label: "Average Booking Value",
        value: `₹${Math.round(averageBookingValue).toLocaleString("en-IN")}`,
        icon: IndianRupee,
        detail: "Based on bookings in selected period",
        trend: getTrend(averageBookingValue, previousAverageBookingValue),
        color: "#087b9a",
        darkColor: "#6eddf5",
      },
      {
        label: "Active Providers",
        value: activeProviders,
        icon: UserRoundCheck,
        detail: `${availableProviders} available · ${providers.length} total`,
        color: "#087d5a",
        darkColor: "#5de0b0",
      },
    ];
    const dashboardReport = [
      { metric: "Bookings in period", value: rangeBookings.length, period: `Last ${days} days` },
      {
        metric: remoteWorkspace ? "Revenue from paid bookings (INR)" : "Successful revenue (INR)",
        value: revenue,
        period: `Last ${days} days`,
      },
      { metric: "Pending bookings", value: pending, period: `Last ${days} days` },
      { metric: "Bookings today", value: todayBookings, period: todayKey },
      { metric: "Average booking value (INR)", value: Math.round(averageBookingValue), period: `Last ${days} days` },
      { metric: "Active providers", value: activeProviders, period: "Current" },
      {
        metric: remoteWorkspace ? "Unpaid bookings (INR)" : "Pending payments (INR)",
        value: pendingPaymentAmount,
        period: `Last ${days} days`,
      },
      {
        metric: "Open complaints",
        value: remoteWorkspace ? "Not connected" : openComplaints.length,
        period: `Last ${days} days`,
      },
    ];
    const currentMonthLabel = now.toLocaleDateString("en-IN", {
      month: "long",
      year: "numeric",
    });
    const targetMetrics = [
      {
        key: "revenue",
        label: "Revenue",
        actual: currentMonthRevenue,
        formattedActual: `₹${currentMonthRevenue.toLocaleString("en-IN")}`,
        formattedTarget: `₹${dashboardTargets.revenue.toLocaleString("en-IN")}`,
      },
      {
        key: "bookings",
        label: "Bookings",
        actual: currentMonthBookings,
        formattedActual: currentMonthBookings.toLocaleString("en-IN"),
        formattedTarget: dashboardTargets.bookings.toLocaleString("en-IN"),
      },
    ];

    return (
      <>
        <div className="page-heading">
          <div>
            <h2>Business Overview</h2>
            <p>Track business performance against the previous period.</p>
          </div>

          <div className="heading-actions">
            <select
              className="dashboard-range"
              value={dashboardRange}
              onChange={(event) => setDashboardRange(event.target.value)}
            >
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="90">Last 90 days</option>
            </select>

            <button
              className="btn btn-light"
              onClick={() => exportRowsCSV(
                dashboardReport,
                `astra-dashboard-report-last-${days}-days.csv`
              )}
            >
              <Download size={16} /> Export report
            </button>

            <button
              className="btn btn-light"
              onClick={async () => {
                if (!remoteWorkspace) {
                  setData(readData(storageKey));
                  notify("Dashboard demo data reloaded");
                  return;
                }
                try {
                  await refreshCoreData();
                  notify("Core records refreshed from Supabase");
                } catch (error) {
                  notify(`Refresh failed: ${error instanceof Error ? error.message : "Unknown error"}`);
                }
              }}
            >
              <RefreshCw size={16} /> Refresh
            </button>

            <button
              className="btn btn-primary"
              onClick={() => navigateToPage("POS Booking")}
            >
              <Plus size={16} /> Create Booking
            </button>
          </div>
        </div>

        <div className="dashboard-welcome">
          <div>
            <span className="welcome-eyebrow">ASTRA OS CONTROL CENTER</span>
            <h3 className="dashboard-welcome-title">Welcome, Sir</h3>
            <p>Here's what's happening across your business today.</p>
          </div>
          <div className="welcome-visual" aria-hidden="true">
            <span className="welcome-orbit welcome-orbit-one" />
            <span className="welcome-orbit welcome-orbit-two" />
            <span className="welcome-orb" />
            <div className="welcome-icon"><LayoutDashboard size={34} /></div>
          </div>
        </div>

        <div className="integration-grid">
          {[
            ["Customer App", "Application status", remoteWorkspace ? "Not connected" : "Demo"],
            ["Provider App", "Provider platform", remoteWorkspace ? "Not connected" : "Demo"],
            ["Website", "Website integration", remoteWorkspace ? "Not connected" : "Demo"],
            ["WhatsApp API", "Messaging integration", "Not connected"],
            ["IVR System", "Call management", "Not connected"],
            ["SMS & DLT", "SMS gateway", "Not connected"],
          ].map(([name, description, status]) => (
            <div className="integration-card" key={name}>
              <div className="integration-icon"><Globe size={19} /></div>
              <div>
                <b>{name}</b>
                <small>{description}</small>
              </div>
              <Status value={status} />
            </div>
          ))}
        </div>

        <div className="stats-grid">
          {stats.map((stat) => {
            const TrendIcon = stat.trend?.direction === "up"
              ? ArrowUpRight
              : stat.trend?.direction === "down"
                ? ArrowDownRight
                : Minus;

            return (
              <div
                className="stat-card analytics-stat"
                key={stat.label}
                style={{ "--stat-accent": dark ? stat.darkColor : stat.color }}
              >
                <div className="stat-top">
                  <span>{stat.label}</span>
                  <div className="stat-icon">
                    <stat.icon size={19} />
                  </div>
                </div>
                <h3>{stat.value}</h3>
                <div className="stat-footer">
                  <small className="stat-detail">
                    <span className="stat-dot" />
                    {stat.detail}
                  </small>
                  {stat.trend && (
                    <span
                      className={`stat-trend stat-trend-${stat.trend.tone}`}
                      title={`Compared with the previous ${days}-day period`}
                      aria-label={`${stat.label}: ${stat.trend.label} compared with the previous ${days}-day period`}
                    >
                      <TrendIcon size={12} aria-hidden="true" />
                      {stat.trend.label}
                      <small>vs prior</small>
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="dashboard-grid action-targets-grid">
          <section className="panel action-panel">
            <div className="panel-heading">
              <div>
                <h3>Action Center</h3>
                <p>Items that may need your attention</p>
              </div>
              <span className="action-total">
                {actionItems.reduce((sum, item) => sum + item.count, 0)} open
              </span>
            </div>

            {actionItems.length ? (
              <div className="action-list">
                {actionItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      className={`action-row action-row-${item.tone}`}
                      key={item.title}
                      onClick={() => navigateToPage(item.page)}
                    >
                      <span className="action-icon"><Icon size={17} /></span>
                      <span className="action-copy">
                        <b>{item.title}</b>
                        <small>{item.description}</small>
                      </span>
                      <span className="action-count">{item.count}</span>
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="action-empty">
                <CircleCheck size={19} />
                <div>
                  <b>All caught up</b>
                  <small>No outstanding actions right now.</small>
                </div>
              </div>
            )}
          </section>

          <section className="panel target-panel">
            <div className="panel-heading">
              <div>
                <h3>Targets vs actual</h3>
                <p>Month to date · {currentMonthLabel}</p>
              </div>
              <BarChart3 size={18} />
            </div>

            <div className="target-metrics">
              {targetMetrics.map((metric) => {
                const target = dashboardTargets[metric.key];
                const percentage = target
                  ? Math.round((metric.actual / target) * 100)
                  : 0;
                const progress = Math.min(percentage, 100);

                return (
                  <div className="target-metric" key={metric.key}>
                    <div className="target-metric-heading">
                      <b>{metric.label}</b>
                      <span className={target && percentage >= 100 ? "target-achieved" : ""}>
                        {target ? `${percentage}%` : "Set a target"}
                      </span>
                    </div>
                    <div className="target-metric-values">
                      <strong>{metric.formattedActual}</strong>
                      <small>
                        {target ? `of ${metric.formattedTarget}` : "actual this month"}
                      </small>
                    </div>
                    <div
                      className={`target-track ${target ? "" : "target-track-empty"}`}
                      aria-hidden="true"
                    >
                      <div className="target-fill" style={{ width: `${progress}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>

            <form className="target-form" onSubmit={saveDashboardTargets}>
              <label className="target-field">
                <span>Monthly revenue target</span>
                <div className="target-input-wrap">
                  <span aria-hidden="true">₹</span>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    required
                    aria-label="Monthly revenue target"
                    value={targetDraft.revenue}
                    onChange={(event) => {
                      setTargetDraft((old) => ({ ...old, revenue: event.target.value }));
                      setTargetError("");
                    }}
                  />
                </div>
              </label>
              <label className="target-field">
                <span>Monthly booking target</span>
                <input
                  type="number"
                  min="1"
                  step="1"
                  required
                  aria-label="Monthly booking target"
                  value={targetDraft.bookings}
                  onChange={(event) => {
                    setTargetDraft((old) => ({ ...old, bookings: event.target.value }));
                    setTargetError("");
                  }}
                />
              </label>
              <button className="btn btn-primary target-save" type="submit">
                <Check size={15} />
                {dashboardTargets.bookings && dashboardTargets.revenue
                  ? "Update targets"
                  : "Save targets"}
              </button>
            </form>
            {targetError && <p className="target-error" role="alert">{targetError}</p>}
            <p className="target-note">Targets are saved locally in this browser.</p>
          </section>
        </div>

        <div className="analytics-chart-grid">
          <AnalyticsChart
            title="Revenue Analytics"
            subtitle={`${remoteWorkspace ? "Bookings marked paid" : "Successful payments"} · Last ${days} days`}
            labels={labels}
            values={revenueSeries}
            color="#159b70"
            prefix="₹"
          />

          <AnalyticsChart
            title="Booking Performance"
            subtitle={`Booking volume · Last ${days} days`}
            labels={labels}
            values={bookingSeries}
            color="#5989e6"
          />
        </div>

        <div className="dashboard-grid analytics-lower-grid">
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h3>Service Performance</h3>
                <p>Bookings by service category</p>
              </div>
              <Wrench size={18} />
            </div>

            {serviceCounts.map((service, index) => (
              <AnalyticsProgress
                key={service.name}
                label={service.name}
                value={service.count}
                total={serviceTotal}
                color={["#159b70", "#5989e6", "#a078dc", "#d99b3c"][index % 4]}
              />
            ))}

            {!serviceCounts.length && (
              <p className="analytics-empty">No services available.</p>
            )}
          </section>

          <section className="panel">
            <div className="panel-heading">
              <div>
                <h3>Operations Overview</h3>
                <p>Bookings · Last {days} days</p>
              </div>
              <Activity size={18} />
            </div>

            {[
              ["Pending", pending, "#d99b3c"],
              ["Confirmed", confirmed, "#5989e6"],
              ["Assigned / In progress", assigned + ongoing, "#9a72df"],
              ["Completed", completed, "#159b70"],
              ["Cancelled", cancelled, "#dc6262"],
            ].map(([label, value, color]) => (
              <div className="overview-row" key={label}>
                <span><i style={{ background: color }} />{label}</span>
                <b>{value}</b>
              </div>
            ))}
          </section>
        </div>

        <div className="dashboard-grid analytics-lower-grid">
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h3>Recent Bookings</h3>
                <p>Latest customer booking activity</p>
              </div>
              <button className="text-button" onClick={() => navigateToPage("Bookings")}>
                View all <ArrowUpRight size={14} />
              </button>
            </div>

            <DataTable
              rows={recentBookings}
              columns={["id", "customer", "service", "amount", "status"]}
              compact
              onRow={(row) => {
                navigateToPage("Bookings");
                setBookingDetail(row);
              }}
            />
          </section>

          <section className="panel">
            <div className="panel-heading">
              <div>
                <h3>Provider Performance</h3>
                <p>Bookings assigned to providers</p>
              </div>
              <Users size={18} />
            </div>

            {providerStats.slice(0, 5).map((provider) => (
              <div className="provider-performance" key={provider.id}>
                <div className="provider-performance-avatar">
                  {provider.name?.charAt(0) || "P"}
                </div>
                <div className="provider-performance-info">
                  <b>{provider.name}</b>
                  <small>{provider.bookingCount} bookings · {provider.completedCount} completed</small>
                </div>
                <Status value={provider.status} />
              </div>
            ))}

            {!providerStats.length && (
              <p className="analytics-empty">No providers available.</p>
            )}
          </section>
        </div>

        <div className="dashboard-grid analytics-lower-grid">
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h3>{remoteWorkspace ? "Payment Transactions" : "Recent Transactions"}</h3>
                <p>
                  {remoteWorkspace
                    ? "Payment transactions are not connected to Supabase yet."
                    : `Latest payments · Last ${days} days`}
                </p>
              </div>
              {!remoteWorkspace && (
                <button
                  className="text-button"
                  onClick={() => navigateToPage("Payment History")}
                >
                  View all <ArrowUpRight size={14} />
                </button>
              )}
            </div>

            {remoteWorkspace
              ? <p className="analytics-empty">Payment transaction records are not available yet.</p>
              : (
                <DataTable
                  rows={recentPayments}
                  columns={["id", "customer", "method", "amount", "status"]}
                  compact
                />
              )}
          </section>

          <section className="panel attention-panel">
            <div className="panel-heading">
              <div>
                <h3>Period Summary</h3>
                <p>Key activity · Last {days} days</p>
              </div>
              <BarChart3 size={18} />
            </div>
            <div className="overview-row">
              <span><i style={{ background: "#159b70" }} />Bookings created</span>
              <b>{rangeBookings.length}</b>
            </div>
            <div className="overview-row">
              <span>
                <i style={{ background: "#5989e6" }} />
                {remoteWorkspace ? "Bookings marked paid" : "Successful payments"}
              </span>
              <b>{successfulPayments.length}</b>
            </div>
            <div className="overview-row">
              <span><i style={{ background: "#d99b3c" }} />Open complaints</span>
              <b>{remoteWorkspace ? "Not connected" : openComplaints.length}</b>
            </div>
            <div className="overview-row">
              <span>
                <i style={{ background: "#9a72df" }} />
                {remoteWorkspace ? "Unpaid bookings" : "Pending payments"}
              </span>
              <b>{pendingPayments.length}</b>
            </div>
          </section>
        </div>

        <div className="dashboard-grid analytics-lower-grid">
          <section className="panel attention-panel">
            <div className="panel-heading">
              <div>
                <h3>{remoteWorkspace ? "Unpaid Bookings" : "Pending Payments"}</h3>
                <p>
                  {remoteWorkspace
                    ? "Payment status is based on the booking record."
                    : "Transactions requiring attention"}
                </p>
              </div>
              <Wallet size={18} />
            </div>
            <h2>₹{pendingPaymentAmount.toLocaleString("en-IN")}</h2>
            <p>
              {pendingPayments.length} {remoteWorkspace ? "bookings awaiting payment" : "transactions awaiting action"}
            </p>
            <button
              className="text-button"
              onClick={() => navigateToPage(remoteWorkspace ? "Bookings" : "Payment History")}
            >
              {remoteWorkspace ? "Open bookings" : "Open payment history"} <ArrowUpRight size={14} />
            </button>
          </section>

          <section className="panel attention-panel">
            <div className="panel-heading">
              <div>
                <h3>Open Complaints</h3>
                <p>Customer issues requiring attention</p>
              </div>
              <AlertCircle size={18} />
            </div>
            <h2>{remoteWorkspace ? "—" : openComplaints.length}</h2>
            <p>
              {remoteWorkspace
                ? "Complaint records are not connected to Supabase yet."
                : "Unresolved customer complaints"}
            </p>
            <button className="text-button" onClick={() => navigateToPage("Complaints")}>
              Open complaints <ArrowUpRight size={14} />
            </button>
          </section>
        </div>
      </>
    );
  };

  /* POS BOOKING */

  const renderPOS = () => {
    const services = data.Services || [];

    return (
      <>
        <div className="page-heading">
          <div>
            <h2>POS Booking</h2>
            <p>Create a manual service booking.</p>
          </div>
        </div>

        <div className="pos-layout">
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h3>Service Catalogue</h3>
                <p>Select a service to add to the booking</p>
              </div>
            </div>

            <div className="pos-products">
              {services.map((service) => (
                <div className="pos-product" key={service.id}>
                  <div className="product-placeholder"><Wrench size={25} /></div>
                  <b>{service.name}</b>
                  <span>₹{service.price}</span>
                  <button className="btn btn-primary btn-small" onClick={() => addToCart(service)}>
                    <Plus size={14} /> Add
                  </button>
                </div>
              ))}
            </div>
          </section>

          <section className="panel pos-cart">
            <h3>Customer Details</h3>
            <input placeholder="Customer name" id="pos-customer" />
            <input placeholder="Phone number" id="pos-phone" />
            <input placeholder="Customer email" id="pos-email" />
            <input placeholder="Customer city" id="pos-city" />
            <input placeholder="Customer address" id="pos-address" />
            <input type="date" id="pos-date" defaultValue={new Date().toISOString().slice(0, 10)} />
            <input type="time" id="pos-time" />

            <div className="panel-heading cart-heading">
              <h3>Order Summary</h3>
              <span>{cart.length} items</span>
            </div>

            {cart.map((item, index) => (
              <div className="cart-row" key={`${item.id}-${index}`}>
                <span>{item.name}</span>
                <b>₹{item.price}</b>
                <IconButton
                  icon={X}
                  title="Remove"
                  onClick={() => setCart((old) => old.filter((_, i) => i !== index))}
                />
              </div>
            ))}

            <div className="cart-total">
              <span>Total</span>
              <b>₹{cartTotal}</b>
            </div>

            <button
              className="btn btn-primary full-width"
              onClick={async () => {
                const customer = document.getElementById("pos-customer")?.value;
                const phone = document.getElementById("pos-phone")?.value;
                const email = document.getElementById("pos-email")?.value;
                const city = document.getElementById("pos-city")?.value;
                const address = document.getElementById("pos-address")?.value;
                const date = document.getElementById("pos-date")?.value;
                const time = document.getElementById("pos-time")?.value;

                if (!customer || !cart.length) {
                  return notify("Enter customer name and add a service");
                }

                if (remoteWorkspace && cart.length !== 1) {
                  return notify("Create one service booking at a time for this workspace.");
                }

                const booking = {
                  id: makeId("AST"),
                  customer,
                  phone: phone || "",
                  email: email || "",
                  address: address || "",
                  city: city || "",
                  service: cart.map((item) => item.name).join(", "),
                  provider: "Unassigned",
                  date: date || new Date().toISOString().slice(0, 10),
                  time: time || "",
                  amount: cartTotal,
                  paymentMethod: "Cash",
                  paymentStatus: "Unpaid",
                  status: "Pending",
                  callStatus: "Pending",
                  notes: "Created from POS Booking.",
                  createdAt: new Date().toISOString(),
                  timeline: [
                    {
                      label: "Booking created",
                      detail: "Booking created from POS by administrator.",
                      time: getTimelineTime(),
                      date: new Date().toLocaleDateString("en-IN"),
                    },
                  ],
                };

                if (remoteWorkspace) {
                  try {
                    await createCoreBooking(businessId, {
                      ...booking,
                      serviceId: cart[0].id,
                    });
                    await refreshCoreData();
                    setCart([]);
                    navigateToPage("Bookings");
                    notify("Booking saved to Supabase");
                  } catch (error) {
                    notify(`Booking creation failed: ${error instanceof Error ? error.message : "Unknown error"}`);
                  }
                  return;
                }

                setData((old) => ({
                  ...old,
                  Bookings: [booking, ...(old.Bookings || [])],
                }));

                setCart([]);
                navigateToPage("Bookings");
                notify("Booking created successfully");
              }}
            >
              Book Total · ₹{cartTotal}
            </button>
          </section>
        </div>
      </>
    );
  };

  const renderSummaryCards = (cards) => (
    <div className="stats-grid">
      {cards.map(({ label, value, detail, icon: Icon, color }) => (
        <div
          className="stat-card analytics-stat"
          key={label}
          style={{ "--stat-accent": color }}
        >
          <div className="stat-top">
            <span>{label}</span>
            <div className="stat-icon"><Icon size={19} /></div>
          </div>
          <h3>{value}</h3>
          <div className="stat-footer">
            <small className="stat-detail"><span className="stat-dot" />{detail}</small>
          </div>
        </div>
      ))}
    </div>
  );

  const renderEcommerceDashboard = () => {
    const products = data.Products || [];
    const orders = data.Orders || [];
    const lowStock = products.filter(
      (product) => product.status === "Active" && Number(product.stock) <= 5
    ).length;
    const revenue = orders.reduce((total, order) => total + Number(order.total || 0), 0);

    return (
      <>
        <div className="page-heading">
          <div>
            <h2>E-commerce overview</h2>
            <p>Inventory and order figures from records saved in this workspace.</p>
          </div>
          <div className="heading-actions">
            <button className="btn btn-light" onClick={() => navigateToPage("Products")}>
              <Package size={16} /> Products
            </button>
            <button className="btn btn-primary" onClick={() => navigateToPage("Orders")}>
              <ShoppingBag size={16} /> Manage orders
            </button>
          </div>
        </div>
        {renderSummaryCards([
          { label: "Products", value: products.length, detail: "Catalog records", icon: Package, color: "#6366f1" },
          { label: "Low stock", value: lowStock, detail: "Active items at 5 or fewer", icon: AlertCircle, color: "#f59e0b" },
          { label: "Orders", value: orders.length, detail: "Order records", icon: ShoppingBag, color: "#0ea5e9" },
          { label: "Order value", value: `₹${revenue.toLocaleString("en-IN")}`, detail: "Sum of recorded order totals", icon: IndianRupee, color: "#10b981" },
        ])}
      </>
    );
  };

  const renderAgentAnalytics = () => {
    const providers = data.Providers || [];
    const bookings = data.Bookings || [];
    const completedBookings = bookings.filter((booking) => booking.status === "Completed").length;

    return (
      <>
        <div className="page-heading">
          <div>
            <h2>Agent performance</h2>
            <p>Performance indicators calculated from local provider and booking records.</p>
          </div>
          <button className="btn btn-primary" onClick={() => navigateToPage("Providers")}>
            <Users size={16} /> Manage providers
          </button>
        </div>
        {renderSummaryCards([
          { label: "Providers", value: providers.length, detail: "Provider records", icon: Users, color: "#6366f1" },
          { label: "Bookings", value: bookings.length, detail: "All recorded bookings", icon: CalendarDays, color: "#0ea5e9" },
          { label: "Completed", value: completedBookings, detail: "Completed booking records", icon: CircleCheck, color: "#10b981" },
          { label: "Average rating", value: providers.length
            ? (providers.reduce((sum, provider) => sum + Number(provider.rating || 0), 0) / providers.length).toFixed(1)
            : "—",
            detail: "Mean provider rating", icon: Star, color: "#f59e0b" },
        ])}
        <section className="panel table-panel">
          <div className="table-summary">
            <b>Provider activity</b>
            <span>{providers.length} providers</span>
          </div>
          <div className="table-scroll">
            <table>
              <thead>
                <tr><th>PROVIDER</th><th>SERVICE</th><th>BOOKINGS</th><th>COMPLETED</th><th>RATING</th><th>STATUS</th></tr>
              </thead>
              <tbody>
                {providers.map((provider) => {
                  const assigned = bookings.filter((booking) => booking.provider === provider.name);
                  return (
                    <tr key={provider.id}>
                      <td>{provider.name}</td>
                      <td>{provider.service || "—"}</td>
                      <td>{assigned.length}</td>
                      <td>{assigned.filter((booking) => booking.status === "Completed").length}</td>
                      <td>{provider.rating || "—"}</td>
                      <td><Status value={provider.status} /></td>
                    </tr>
                  );
                })}
                {!providers.length && (
                  <tr><td colSpan={6} className="no-results">No provider records available.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </>
    );
  };

  const renderAgentFinance = () => {
    const payouts = data.Payouts || [];
    const paid = payouts
      .filter((payout) => payout.status === "Paid")
      .reduce((total, payout) => total + Number(payout.amount || 0), 0);
    const outstanding = payouts
      .filter((payout) => ["Pending", "Processing"].includes(payout.status))
      .reduce((total, payout) => total + Number(payout.amount || 0), 0);

    return (
      <>
        <div className="page-heading">
          <div>
            <h2>Agent finance</h2>
            <p>Payout totals are calculated from the payout records in this workspace.</p>
          </div>
          <button className="btn btn-primary" onClick={() => navigateToPage("Payouts")}>
            <Wallet size={16} /> Manage payouts
          </button>
        </div>
        {renderSummaryCards([
          { label: "Payout records", value: payouts.length, detail: "All recorded payouts", icon: Wallet, color: "#6366f1" },
          { label: "Paid", value: `₹${paid.toLocaleString("en-IN")}`, detail: "Marked as paid", icon: CircleCheck, color: "#10b981" },
          { label: "Outstanding", value: `₹${outstanding.toLocaleString("en-IN")}`, detail: "Pending or processing", icon: Clock, color: "#f59e0b" },
          { label: "Providers paid", value: new Set(payouts.filter((payout) => payout.status === "Paid").map((payout) => payout.provider)).size, detail: "Distinct provider records", icon: Users, color: "#0ea5e9" },
        ])}
      </>
    );
  };

  const renderAIDashboard = () => {
    const pendingBookings = (data.Bookings || []).filter(
      (booking) => booking.status === "Pending"
    ).length;
    const openComplaints = (data.Complaints || []).filter(
      (complaint) => ["Open", "Pending", "In Progress"].includes(complaint.status)
    ).length;

    return (
      <>
        <div className="page-heading">
          <div>
            <h2>AI operations</h2>
            <p>Operational signals from your saved records. No AI provider is connected.</p>
          </div>
        </div>
        {renderSummaryCards([
          { label: "Bookings to review", value: pendingBookings, detail: "Pending booking records", icon: CalendarDays, color: "#f59e0b" },
          { label: "Open complaints", value: openComplaints, detail: "Unresolved complaint records", icon: AlertCircle, color: "#ef4444" },
        ])}
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>AI connection required</h3>
              <p>Automated recommendations and generated responses are unavailable until an AI service is configured.</p>
            </div>
          </div>
          <div className="heading-actions">
            <button className="btn btn-light" onClick={() => navigateToPage("Booking Desk")}>
              <ClipboardList size={16} /> Open booking desk
            </button>
            <button className="btn btn-primary" onClick={() => navigateToPage("Support Desk")}>
              <Headset size={16} /> Open support desk
            </button>
          </div>
        </section>
      </>
    );
  };

  /* GENERIC TABLE MODULES */

  const renderTablePage = () => {
    if (!rows.length) {
      return (
        <div className="empty-state">
          <Database size={35} />
          <h3>{title}</h3>
          <p>This module is ready for its records and workflows.</p>
          <button className="btn btn-primary" onClick={openAdd}>
            <Plus size={16} /> Add New
          </button>
        </div>
      );
    }

    return (
      <>
        <div className="page-heading">
          <div>
            <h2>{title}</h2>
            <p>Manage and monitor {page.toLowerCase()}.</p>
          </div>

          <div className="heading-actions">
            <button className="btn btn-light" onClick={exportCSV}>
              <Download size={16} /> Export
            </button>
            <button
              className="btn btn-light"
              onClick={() => {
                setSearch("");
                setFilter("All");
                notify("Filters cleared");
              }}
            >
              <RefreshCw size={16} /> Reset
            </button>
            <button className="btn btn-primary" onClick={openAdd}>
              <Plus size={16} /> Add New
            </button>
          </div>
        </div>

        <div className="table-toolbar">
          <div className="search-box">
            <Search size={17} />
            <input
              placeholder={`Search ${page.toLowerCase()}...`}
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPageNumber(1);
              }}
            />
          </div>

          <div className="filter-box">
            <Filter size={16} />
            <select
              value={filter}
              onChange={(event) => {
                setFilter(event.target.value);
                setPageNumber(1);
              }}
            >
              {[
                "All", "Active", "Inactive", "Pending", "Completed",
                "Ongoing", "Cancelled", "Paid", "Processing",
                "Delivered", "Resolved", "Success", "Open",
              ].map((value) => <option key={value}>{value}</option>)}
            </select>
          </div>
        </div>

        <section className="panel table-panel">
          <div className="table-summary">
            <b>All {page}</b>
            <span>{filteredRows.length} records found</span>
          </div>

          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  {columns.map((column) => (
                    <th key={column}>
                      {column.replace(/([A-Z])/g, " $1").toUpperCase()}
                    </th>
                  ))}
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {paginatedRows.map((row) => (
                  <tr key={row.id}>
                    {columns.map((column) => (
                      <td key={column}>
                        {column === "status" ||
                        column === "availability" ||
                        column === "callStatus"
                          ? <Status value={row[column]} />
                          : ["amount", "price", "total"].includes(column)
                            ? `₹${Number(row[column]).toLocaleString("en-IN")}`
                            : column === "rating"
                              ? (
                                <span className="rating">
                                  <Star size={13} fill="currentColor" />
                                  {row[column]}
                                </span>
                              )
                              : row[column] ?? "—"}
                      </td>
                    ))}

                    <td>
                      <div className="row-actions">
                        <IconButton icon={Eye} title="View" onClick={() => setSelectedRow(row)} />
                        <IconButton icon={Pencil} title="Edit" onClick={() => openEdit(row)} />
                        <IconButton icon={Trash2} title="Delete" danger onClick={() => deleteRecord(row)} />
                      </div>
                    </td>
                  </tr>
                ))}

                {!paginatedRows.length && (
                  <tr>
                    <td colSpan={columns.length + 1} className="no-results">
                      No records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="pagination">
            <span>
              Showing {filteredRows.length ? (pageNumber - 1) * pageSize + 1 : 0}
              {" "}–{Math.min(pageNumber * pageSize, filteredRows.length)}
              {" "}of {filteredRows.length}
            </span>

            <div>
              <button
                disabled={pageNumber <= 1}
                onClick={() => setPageNumber((number) => number - 1)}
              >
                <ChevronLeft size={16} />
              </button>
              <b>{pageNumber} / {totalPages}</b>
              <button
                disabled={pageNumber >= totalPages}
                onClick={() => setPageNumber((number) => number + 1)}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </section>
      </>
    );
  };

  /* DYNAMIC ADD / EDIT FORM */

  const formFields = () => {
    const sample = rows[0] || {};
    const schema = moduleSchemas[page] ||
      (page === "Low Stock" ? moduleSchemas.Products : null);
    const fields = schema || (modal?.mode === "edit"
      ? Object.keys(form).filter((key) => key !== "id")
      : Object.keys(sample).filter((key) => key !== "id")
    ).map((key) => ({
      key,
      label: key.replace(/([A-Z])/g, " $1").replace(/^./, (letter) => letter.toUpperCase()),
      type: key.toLowerCase().includes("status")
        ? "select"
        : ["amount", "price", "total", "stock", "bookings"].includes(key)
          ? "number"
          : "text",
      required: false,
      options: key.toLowerCase().includes("status")
        ? [
            "Active", "Inactive", "Pending", "Completed",
            "Ongoing", "Cancelled", "Paid", "Processing",
            "Delivered", "Resolved", "Success", "Open",
          ]
        : undefined,
    }));

    if (!fields.length) {
      return <p>This module's detailed form will be configured in its dedicated screen.</p>;
    }

    return (
      <div className="form-grid">
        {fields.map((field) => (
          <label key={field.key}>
            {field.label}

            {field.type === "select" ? (
              <select
                required={field.required}
                value={form[field.key] ?? field.defaultValue ?? ""}
                onChange={(event) =>
                  setForm((old) => ({ ...old, [field.key]: event.target.value }))
                }
              >
                {field.options?.map((value) => <option key={value}>{value}</option>)}
              </select>
            ) : field.type === "textarea" ? (
              <textarea
                required={field.required}
                value={form[field.key] ?? ""}
                onChange={(event) =>
                  setForm((old) => ({ ...old, [field.key]: event.target.value }))
                }
                placeholder={`Enter ${field.label.toLowerCase()}`}
              />
            ) : (
              <input
                required={field.required}
                value={form[field.key] ?? ""}
                type={field.type || "text"}
                min={field.type === "number" ? "0" : undefined}
                onChange={(event) =>
                  setForm((old) => ({ ...old, [field.key]: event.target.value }))
                }
                placeholder={`Enter ${field.label.toLowerCase()}`}
              />
            )}
          </label>
        ))}
      </div>
    );
  };

  const renderPlaceholder = () => (
    <div className="empty-state">
      <div className="empty-icon"><Layers size={30} /></div>
      <h3>{title}</h3>
      <p>Welcome to the {title} module. This section is included in the ASTRA OS navigation.</p>

      <div className="placeholder-actions">
        <button
          className="btn btn-primary"
          onClick={() => notify(`${title} module selected`)}
        >
          Open Module
        </button>
        <button className="btn btn-light" onClick={() => navigateToPage("Dashboard")}>
          Back to Dashboard
        </button>
      </div>
    </div>
  );

  const renderContent = () => {
    if (page === "Dashboard") return renderDashboard();
    if (page === "Bookings") return renderBookings();
    if (page === "POS Booking" || page === "Product POS") return renderPOS();
    if (page === "Ecommerce Dashboard") return renderEcommerceDashboard();
    if (page === "AI Dashboard") return renderAIDashboard();
    if (page === "Agent Analytics") return renderAgentAnalytics();
    if (page === "Agent Finance") return renderAgentFinance();
    if (rows.length || moduleSchemas[page] || page === "Low Stock") return renderTablePage();
    return renderPlaceholder();
  };

  return (
    <div
      className={`app-shell ${dark ? "dark-mode" : ""}`}
      style={{ colorScheme: dark ? "dark" : "light" }}
    >
      {mobileMenu && (
        <div className="mobile-overlay" onClick={() => setMobileMenu(false)} />
      )}

      <aside
        className={`sidebar ${sidebarOpen ? "" : "sidebar-mini"} ${
          mobileMenu ? "mobile-open" : ""
        }`}
      >
        <div className="brand">
          <div className="brand-logo">A</div>
          {sidebarOpen && (
            <div>
              <b>ASTRA<span>OS</span></b>
              <small>BUSINESS CONTROL</small>
            </div>
          )}
          <button
            className="collapse-btn"
            type="button"
            aria-label={sidebarOpen ? "Collapse navigation" : "Expand navigation"}
            aria-expanded={sidebarOpen}
            aria-controls="primary-navigation"
            title={sidebarOpen ? "Collapse navigation" : "Expand navigation"}
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <ChevronLeft size={17} /> : <ChevronRight size={17} />}
          </button>
        </div>

        <div className="workspace">
          <div className="workspace-avatar">AT</div>
          {sidebarOpen && (
            <div>
              <b>{businessName}</b>
              <small>{businessRole.replaceAll("_", " ")}</small>
            </div>
          )}
          {sidebarOpen && canSwitchBusiness && (
            <button
              className="workspace-switch"
              onClick={auth.switchBusiness}
              title="Switch business"
              type="button"
            >
              <ChevronDown size={15} />
            </button>
          )}
        </div>

        <nav className="sidebar-nav" id="primary-navigation">
          {navigation.map((group) => (
            <div className="nav-group" key={group.title}>
              {sidebarOpen && (
                <button
                  className="nav-group-title"
                  onClick={() =>
                    setExpandedGroups((old) => ({
                      ...old,
                      [group.title]: !old[group.title],
                    }))
                  }
                >
                  {group.title}
                  <ChevronDown
                    size={13}
                    className={expandedGroups[group.title] ? "" : "rotated"}
                  />
                </button>
              )}

              {(expandedGroups[group.title] || !sidebarOpen) &&
                group.items.map(([label, Icon]) => (
                  <button
                    key={label}
                    title={label}
                    className={`nav-item ${page === label ? "active" : ""}`}
                    onClick={() => {
                      navigateToPage(label);
                      setMobileMenu(false);
                    }}
                  >
                    <Icon size={17} />
                    {sidebarOpen && <span>{label}</span>}
                    {sidebarOpen && label === "Bookings" && (
                      <em>{(data.Bookings || []).length}</em>
                    )}
                  </button>
                ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="profile-avatar">{profileInitials}</div>
          {sidebarOpen && (
            <div>
              <b>{auth.isGuest ? profileName : "Administrator"}</b>
              <small>{profileRole}</small>
            </div>
          )}
          {(auth.isGuest || !auth.isDemo) && (
            <button
              aria-label={auth.isGuest ? "Exit guest mode" : "Sign out"}
              className="sidebar-logout"
              title={auth.isGuest ? "Exit guest mode" : "Sign out"}
              type="button"
              onClick={handleSignOut}
            >
              <LogOut size={16} />
              {sidebarOpen && <span>{auth.isGuest ? "Exit guest mode" : "Sign out"}</span>}
            </button>
          )}
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="mobile-menu-btn" onClick={() => setMobileMenu(true)}>
              <Menu size={21} />
            </button>
            <div>
              <b>{title}</b>
              <small>ASTRA OS / {title}</small>
            </div>
          </div>

          <div className="topbar-right">
            <button
              className="icon-button theme-btn"
              onClick={() => setDark((value) => !value)}
              aria-label={`Switch to ${dark ? "light" : "dark"} mode`}
              title={`Switch to ${dark ? "light" : "dark"} mode`}
              type="button"
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <div className="notification-wrap">
              <button
                className="icon-button notification-btn"
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                aria-label={`Notifications${notificationCount ? `, ${notificationCount} alerts` : ""}`}
                aria-expanded={notificationsOpen}
                type="button"
              >
                <Bell size={18} />
                <i hidden={!notificationItems.length} />
              </button>

              {notificationsOpen && (
                <div className="notification-popover">
                  <div className="notification-popover-heading">
                    <b>Operational alerts</b>
                    <span>{notificationCount}</span>
                  </div>
                  {notificationItems.map(({ label, icon: Icon, page: targetPage }) => (
                    <button
                      className="notification-item"
                      key={label}
                      onClick={() => {
                        setNotificationsOpen(false);
                        navigateToPage(targetPage);
                      }}
                      type="button"
                    >
                      <Icon size={15} />
                      {label}
                      <ChevronRight size={14} />
                    </button>
                  ))}
                  {!notificationItems.length && (
                    <p className="notification-empty">No operational alerts.</p>
                  )}
                  <button
                    className="notification-close"
                    onClick={() => setNotificationsOpen(false)}
                    type="button"
                  >
                    Close
                  </button>
                </div>
              )}
            </div>

            <button className="topbar-shortcut" onClick={() => navigateToPage("POS Booking")}>
              <ShoppingCart size={16} /> POS
            </button>

            <button className="topbar-shortcut" onClick={() => navigateToPage("Complaints")}>
              <AlertCircle size={16} /> Complaints
            </button>

            <div className="topbar-user">
              <div className="profile-avatar">{profileInitials}</div>
              <div>
                <b>{profileName}</b>
                <small>{profileRole}</small>
              </div>
            </div>
            {(auth.isGuest || !auth.isDemo) && (
              <button
                aria-label={auth.isGuest ? "Exit guest mode" : "Sign out"}
                className="topbar-shortcut topbar-signout"
                onClick={handleSignOut}
                title={auth.isGuest ? "Exit guest mode" : "Sign out"}
                type="button"
              >
                <LogOut size={16} />
                <span>{auth.isGuest ? "Exit guest mode" : "Sign out"}</span>
              </button>
            )}
          </div>
        </header>

        <div className="content-area">
          <div className="demo-data-notice" role="status">
            <Database size={17} />
            <div>
              <b>
                {remoteWorkspace
                  ? coreDataStatus === "error" ? "Supabase data unavailable" : "Supabase-connected workspace"
                  : "Local demo data"}
              </b>
              <span>
                {remoteWorkspace
                  ? coreDataStatus === "loading"
                    ? "Loading bookings, customers, providers and services from Supabase…"
                    : coreDataStatus === "error" || coreDataError
                      ? coreDataError
                      : "Bookings, customers, providers and services use Supabase. Other modules are saved only in this browser and do not sync."
                  : isSupabaseConfigured
                    ? "This demo workspace uses browser storage; sign in and select a business for Supabase-backed core records."
                    : "This screen uses browser storage. Configure Supabase before using real business data."}
              </span>
            </div>
          </div>
          {renderContent()}
        </div>

        <footer className="app-footer">
          <span>© 2026 ASTRA TECH. All rights reserved.</span>
          <span>ASTRA OS <b>v1.1</b></span>
        </footer>
      </main>

      {modal && (
        <Modal
          title={modal.mode === "edit" ? `Edit ${page}` : `Add ${page}`}
          onClose={() => setModal(null)}
          onSave={saveRecord}
        >
          {formFields()}
        </Modal>
      )}

      {selectedRow && (
        <div className="modal-backdrop" onMouseDown={() => setSelectedRow(null)}>
          <div
            className="modal detail-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="modal-head">
              <h3>Record Details</h3>
              <IconButton icon={X} onClick={() => setSelectedRow(null)} />
            </div>

            <div className="detail-list">
              {Object.entries(selectedRow).map(([key, value]) => (
                <div key={key}>
                  <span>{key.replace(/([A-Z])/g, " $1")}</span>
                  <b>{typeof value === "object" ? JSON.stringify(value) : String(value)}</b>
                </div>
              ))}
            </div>

            <div className="modal-foot">
              <button className="btn btn-light" onClick={() => setSelectedRow(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="toast">
          <CircleCheck size={17} />
          {toast}
        </div>
      )}
      {showDashboardWelcome && (
        <div className="dashboard-welcome-transition" role="status" aria-live="polite">
          <div className="dashboard-welcome-wave" aria-hidden="true" />
          <div className="dashboard-welcome-message">
            <span className="dashboard-welcome-kicker">ASTRA OS · BUSINESS CONTROL</span>
            <h2>Welcome, Sir</h2>
            <p>
              {auth.isGuest
                ? "Your local preview workspace is ready."
                : `Preparing your ${businessName} workspace...`}
            </p>
            <span className="dashboard-welcome-dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          </div>
        </div>
      )}
      <AssistantChat dark={dark} />
    </div>
  );
}

/* REUSABLE TABLE */

function DataTable({ rows, columns, compact, onRow }) {
  return (
    <div className={`table-scroll ${compact ? "compact-table" : ""}`}>
      <table>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column}>{column.toUpperCase()}</th>
            ))}
          </tr>
        </thead>

        <tbody>
          {rows.map((row) => (
            <tr
              key={row.id}
              onClick={() => onRow?.(row)}
              style={{ cursor: onRow ? "pointer" : "default" }}
            >
              {columns.map((column) => (
                <td key={column}>
                  {column === "status"
                    ? <Status value={row[column]} />
                    : ["amount", "price", "total"].includes(column)
                      ? `₹${Number(row[column] || 0).toLocaleString("en-IN")}`
                      : row[column] ?? "—"}
                </td>
              ))}
            </tr>
          ))}

          {!rows.length && (
            <tr>
              <td colSpan={columns.length}>No records</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
