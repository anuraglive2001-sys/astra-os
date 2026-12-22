import { supabase } from "./supabase.js";

const customerReadRoles = new Set([
  "owner",
  "admin",
  "operations_manager",
  "dispatch_manager",
  "support_manager",
  "support_agent",
]);

const providerReadRoles = new Set([
  "owner",
  "admin",
  "operations_manager",
  "dispatch_manager",
  "provider_manager",
]);

const bookingReadRoles = new Set([
  "owner",
  "admin",
  "operations_manager",
  "finance_manager",
  "dispatch_manager",
  "support_manager",
  "support_agent",
]);

function requireWorkspace(businessId) {
  if (!supabase) throw new Error("Supabase is not configured.");
  if (!businessId) throw new Error("Select a business workspace first.");
}

function rowsFrom(result, label) {
  if (result.error) throw new Error(`${label}: ${result.error.message}`);
  return result.data || [];
}

function rowFrom(result, label) {
  if (result.error) throw new Error(`${label}: ${result.error.message}`);
  if (!result.data) throw new Error(`${label}: no record was returned.`);
  return result.data;
}

function toUiStatus(isActive) {
  return isActive ? "Active" : "Inactive";
}

function toAvailability(value) {
  if (value === "available") return "Available";
  if (value === "busy") return "Busy";
  return "Unavailable";
}

function toDatabaseAvailability(value) {
  if (value === "Available") return "available";
  if (value === "Busy") return "busy";
  return "offline";
}

function toUiBookingStatus(value) {
  const statuses = {
    pending: "Pending",
    confirmed: "Confirmed",
    assigned: "Assigned",
    accepted: "Assigned",
    in_progress: "Ongoing",
    completed: "Completed",
    cancelled: "Cancelled",
    rejected: "Rejected",
    refunded: "Refunded",
  };
  return statuses[value] || value;
}

function toDatabaseBookingStatus(value) {
  const statuses = {
    Pending: "pending",
    Confirmed: "confirmed",
    Assigned: "assigned",
    Ongoing: "in_progress",
    Completed: "completed",
    Cancelled: "cancelled",
  };
  const status = statuses[value];
  if (!status) throw new Error(`Unsupported booking status: ${value}.`);
  return status;
}

function formatTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function toScheduledAt(dateValue, timeValue) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateValue || "")) {
    throw new Error("Enter a valid booking date.");
  }

  const match = String(timeValue || "12:00 AM").match(
    /^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i,
  );
  if (!match) throw new Error("Enter a valid booking time.");

  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const meridiem = match[3]?.toUpperCase();
  if (hours > 23 || minutes > 59 || (meridiem && hours > 12)) {
    throw new Error("Enter a valid booking time.");
  }
  if (meridiem) {
    hours = hours % 12 + (meridiem === "PM" ? 12 : 0);
  }

  const date = new Date(`${dateValue}T${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:00`);
  if (Number.isNaN(date.getTime())) throw new Error("Enter a valid booking date and time.");
  return date.toISOString();
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function mapHistoryEvent(event) {
  const date = new Date(event.created_at);
  const nextStatus = toUiBookingStatus(event.new_status);
  const previousStatus = event.previous_status
    ? toUiBookingStatus(event.previous_status)
    : null;

  return {
    label: previousStatus
      ? `Status changed to ${nextStatus}`
      : "Booking created",
    detail: previousStatus
      ? `Booking status changed from ${previousStatus} to ${nextStatus}.`
      : "Booking received.",
    date: Number.isNaN(date.getTime())
      ? ""
      : date.toLocaleDateString("en-IN"),
    time: Number.isNaN(date.getTime()) ? "" : formatTime(date),
  };
}

export async function loadCoreData(businessId, role) {
  requireWorkspace(businessId);

  const empty = { Users: [], Providers: [], Services: [], Bookings: [] };
  const [
    categoriesResult,
    servicesResult,
    customersResult,
    providersResult,
    bookingsResult,
    historyResult,
  ] = await Promise.all([
    supabase
      .from("service_categories")
      .select("id, name")
      .eq("business_id", businessId),
    supabase
      .from("services")
      .select("id, category_id, name, description, price, duration_minutes, is_active, created_at")
      .eq("business_id", businessId)
      .order("created_at", { ascending: false }),
    customerReadRoles.has(role)
      ? supabase
          .from("customers")
          .select("id, full_name, email, phone, city, address, is_active")
          .eq("business_id", businessId)
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [], error: null }),
    providerReadRoles.has(role)
      ? supabase
          .from("providers")
          .select("id, full_name, email, phone, city, availability, service, rating, is_active")
          .eq("business_id", businessId)
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [], error: null }),
    bookingReadRoles.has(role)
      ? supabase
          .from("bookings")
          .select("id, customer_id, service_id, provider_id, scheduled_at, status, amount, payment_method, payment_status, call_status, notes, created_at")
          .eq("business_id", businessId)
          .order("scheduled_at", { ascending: false })
      : Promise.resolve({ data: [], error: null }),
    bookingReadRoles.has(role)
      ? supabase
          .from("booking_status_history")
          .select("booking_id, previous_status, new_status, created_at")
          .eq("business_id", businessId)
          .order("created_at", { ascending: true })
      : Promise.resolve({ data: [], error: null }),
  ]);

  const categories = rowsFrom(categoriesResult, "Could not load service categories");
  const services = rowsFrom(servicesResult, "Could not load services");
  const customers = rowsFrom(customersResult, "Could not load customers");
  const providers = rowsFrom(providersResult, "Could not load providers");
  const bookings = rowsFrom(bookingsResult, "Could not load bookings");
  const history = rowsFrom(historyResult, "Could not load booking history");

  const categoriesById = new Map(categories.map((category) => [category.id, category.name]));
  const customersById = new Map(customers.map((customer) => [customer.id, customer]));
  const providersById = new Map(providers.map((provider) => [provider.id, provider]));
  const servicesById = new Map(services.map((service) => [service.id, service]));
  const bookingCountByService = new Map();
  const historyByBooking = new Map();

  bookings.forEach((booking) => {
    bookingCountByService.set(
      booking.service_id,
      (bookingCountByService.get(booking.service_id) || 0) + 1,
    );
  });
  history.forEach((event) => {
    const entries = historyByBooking.get(event.booking_id) || [];
    entries.push(mapHistoryEvent(event));
    historyByBooking.set(event.booking_id, entries);
  });

  const serviceRows = services.map((service) => ({
    id: service.id,
    name: service.name,
    category: categoriesById.get(service.category_id) || "",
    price: Number(service.price),
    durationMinutes: service.duration_minutes,
    description: service.description || "",
    bookings: bookingCountByService.get(service.id) || 0,
    status: toUiStatus(service.is_active),
  }));

  const customerRows = customers.map((customer) => ({
    id: customer.id,
    name: customer.full_name,
    email: customer.email || "",
    phone: customer.phone || "",
    city: customer.city || "",
    address: customer.address || "",
    status: toUiStatus(customer.is_active),
  }));

  const providerRows = providers.map((provider) => ({
    id: provider.id,
    name: provider.full_name,
    email: provider.email || "",
    phone: provider.phone || "",
    service: provider.service || "",
    rating: provider.rating == null ? "" : String(provider.rating),
    availability: toAvailability(provider.availability),
    city: provider.city || "",
    status: toUiStatus(provider.is_active),
  }));

  const bookingRows = bookings.map((booking) => {
    const customer = customersById.get(booking.customer_id);
    const service = servicesById.get(booking.service_id);
    const provider = providersById.get(booking.provider_id);
    const scheduledAt = new Date(booking.scheduled_at);
    const timeline = historyByBooking.get(booking.id) || [];

    return {
      id: booking.id,
      customerId: booking.customer_id,
      serviceId: booking.service_id,
      providerId: booking.provider_id,
      customer: customer?.full_name || "Customer",
      phone: customer?.phone || "",
      email: customer?.email || "",
      address: customer?.address || "",
      city: customer?.city || "",
      service: service?.name || "Service",
      provider: provider?.full_name || "Unassigned",
      date: formatDate(booking.scheduled_at),
      time: Number.isNaN(scheduledAt.getTime()) ? "" : formatTime(scheduledAt),
      amount: Number(booking.amount),
      paymentMethod: booking.payment_method,
      paymentStatus: booking.payment_status,
      callStatus: booking.call_status,
      status: toUiBookingStatus(booking.status),
      notes: booking.notes || "",
      createdAt: booking.created_at,
      timeline,
    };
  });

  return {
    ...empty,
    Users: customerRows,
    Providers: providerRows,
    Services: serviceRows,
    Bookings: bookingRows,
  };
}

async function findOrCreateCategory(businessId, name) {
  if (!name.trim()) return null;

  const existing = await supabase
    .from("service_categories")
    .select("id")
    .eq("business_id", businessId)
    .eq("name", name.trim())
    .maybeSingle();
  if (existing.error) {
    throw new Error(`Could not check the service category: ${existing.error.message}`);
  }
  if (existing.data) return existing.data.id;

  const created = await supabase
    .from("service_categories")
    .insert({ business_id: businessId, name: name.trim() })
    .select("id")
    .single();
  return rowFrom(created, "Could not create the service category").id;
}

export async function saveCoreRecord(page, businessId, record, recordId = null) {
  requireWorkspace(businessId);

  if (page === "Users") {
    const values = {
      business_id: businessId,
      full_name: record.name.trim(),
      email: record.email.trim() || null,
      phone: record.phone.trim() || null,
      city: record.city.trim() || null,
      address: record.address.trim() || null,
      is_active: record.status !== "Inactive",
    };
    const query = recordId
      ? supabase.from("customers").update(values).eq("id", recordId).eq("business_id", businessId)
      : supabase.from("customers").insert(values);
    const saved = await query.select("*").single();
    const customer = rowFrom(saved, "Could not save the customer");
    return {
      id: customer.id,
      name: customer.full_name,
      email: customer.email || "",
      phone: customer.phone || "",
      city: customer.city || "",
      address: customer.address || "",
      status: toUiStatus(customer.is_active),
    };
  }

  if (page === "Providers") {
    const rating = record.rating === "" ? null : Number(record.rating);
    if (rating != null && (!Number.isFinite(rating) || rating < 0 || rating > 5)) {
      throw new Error("Provider rating must be between 0 and 5.");
    }
    const values = {
      business_id: businessId,
      full_name: record.name.trim(),
      email: record.email?.trim() || null,
      phone: record.phone.trim() || null,
      city: record.city?.trim() || null,
      service: record.service.trim(),
      rating,
      availability: toDatabaseAvailability(record.availability),
      is_active: record.status !== "Inactive",
    };
    const query = recordId
      ? supabase.from("providers").update(values).eq("id", recordId).eq("business_id", businessId)
      : supabase.from("providers").insert(values);
    const saved = await query.select("*").single();
    const provider = rowFrom(saved, "Could not save the provider");
    return {
      id: provider.id,
      name: provider.full_name,
      email: provider.email || "",
      phone: provider.phone || "",
      service: provider.service || "",
      rating: provider.rating == null ? "" : String(provider.rating),
      availability: toAvailability(provider.availability),
      city: provider.city || "",
      status: toUiStatus(provider.is_active),
    };
  }

  if (page === "Service Management") {
    const categoryId = await findOrCreateCategory(businessId, record.category);
    const values = {
      business_id: businessId,
      category_id: categoryId,
      name: record.name.trim(),
      description: record.description.trim() || null,
      price: Number(record.price),
      duration_minutes: record.durationMinutes === ""
        ? null
        : Number(record.durationMinutes),
      is_active: record.status !== "Inactive",
    };
    const query = recordId
      ? supabase.from("services").update(values).eq("id", recordId).eq("business_id", businessId)
      : supabase.from("services").insert(values);
    const saved = await query.select("*").single();
    const service = rowFrom(saved, "Could not save the service");
    return {
      id: service.id,
      name: service.name,
      category: record.category.trim(),
      price: Number(service.price),
      durationMinutes: service.duration_minutes,
      description: service.description || "",
      bookings: 0,
      status: toUiStatus(service.is_active),
    };
  }

  throw new Error(`${page} is not connected to the business database yet.`);
}

export async function deactivateCoreRecord(page, businessId, recordId) {
  requireWorkspace(businessId);
  const table = page === "Users"
    ? "customers"
    : page === "Providers"
      ? "providers"
      : page === "Service Management"
        ? "services"
        : null;
  if (!table) throw new Error(`${page} does not support archive actions.`);

  const result = await supabase
    .from(table)
    .update({ is_active: false })
    .eq("id", recordId)
    .eq("business_id", businessId)
    .select("id")
    .single();
  return rowFrom(result, `Could not archive this ${page.toLowerCase()} record`);
}

export async function updateCoreBookingStatus(businessId, bookingId, status) {
  requireWorkspace(businessId);
  const result = await supabase
    .from("bookings")
    .update({ status: toDatabaseBookingStatus(status) })
    .eq("id", bookingId)
    .eq("business_id", businessId)
    .select("id")
    .single();
  return rowFrom(result, "Could not update the booking status");
}

export async function assignCoreBookingProvider(
  businessId,
  booking,
  providerId,
  providerIsActive,
) {
  requireWorkspace(businessId);
  if (!providerIsActive) throw new Error("This provider is inactive.");

  if (!["Pending", "Confirmed", "Assigned"].includes(booking.status)) {
    throw new Error("A provider can only be assigned to pending or confirmed bookings.");
  }

  const { data, error } = await supabase.rpc("assign_booking_provider", {
    p_business_id: businessId,
    p_booking_id: booking.id,
    p_provider_id: providerId,
  });
  if (error) throw new Error(`Could not assign the provider: ${error.message}`);
  return data;
}

export async function createCoreBooking(businessId, booking) {
  requireWorkspace(businessId);
  if (!booking.serviceId) throw new Error("Select an active service first.");

  const { data, error } = await supabase.rpc("create_admin_booking", {
    p_business_id: businessId,
    p_customer_name: booking.customer,
    p_customer_phone: booking.phone || "",
    p_customer_email: booking.email || "",
    p_customer_city: booking.city || "",
    p_customer_address: booking.address || "",
    p_service_id: booking.serviceId,
    p_scheduled_at: toScheduledAt(booking.date, booking.time),
    p_amount: Number(booking.amount),
    p_payment_method: booking.paymentMethod || "Cash",
    p_payment_status: booking.paymentStatus || "Unpaid",
    p_call_status: booking.callStatus || "Pending",
    p_note: booking.notes || "",
  });
  if (error) throw new Error(`Could not create the booking: ${error.message}`);
  if (!data) throw new Error("The booking was not created.");
  return data;
}

export async function editCoreBooking(businessId, booking, form, services, providers) {
  requireWorkspace(businessId);
  const service = form.service === booking.service
    ? services.find((item) => item.id === booking.serviceId)
    : services.find((item) => item.name === form.service && item.status === "Active");
  if (!service) throw new Error("Choose an existing active service.");

  const providerName = form.provider?.trim();
  const provider = providerName && providerName !== "Unassigned"
    ? providers.find((item) => item.name === providerName && item.status === "Active")
    : null;
  if (providerName && providerName !== "Unassigned" && !provider) {
    throw new Error("Choose an active provider or set the booking to Unassigned.");
  }

  const { error } = await supabase.rpc("update_admin_booking", {
    p_business_id: businessId,
    p_booking_id: booking.id,
    p_customer_id: booking.customerId,
    p_customer_name: form.customer.trim(),
    p_customer_phone: form.phone?.trim() || "",
    p_customer_email: form.email?.trim() || "",
    p_customer_city: form.city?.trim() || "",
    p_customer_address: form.address?.trim() || "",
    p_service_id: service.id,
    p_provider_id: provider?.id || null,
    p_scheduled_at: toScheduledAt(form.date, form.time),
    p_amount: Number(form.amount),
    p_payment_method: form.paymentMethod,
    p_payment_status: form.paymentStatus,
    p_status: toDatabaseBookingStatus(form.status),
    p_note: form.notes || "",
  });
  if (error) throw new Error(`Could not save the booking: ${error.message}`);
}
