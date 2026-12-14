/**
 * Fairfield pre-registration.
 * POST /api/fairfield-preregister
 * Forwards a validated JSON body to CRM_FAIRFIELD_WEBHOOK_URL.
 * The webhook URL is never hardcoded. If the env var is missing, this
 * responds with an error and logs that fact, without logging the submission.
 */

const { randomUUID } = require("crypto");
const querystring = require("querystring");

const AGES = ["Under 3", "3", "4", "5", "6", "7 or older"];
const PROGRAMS = {
  "Harbor Academy (preschool)": "h",
  "Floortime Program (full day)": "f",
  "Not sure yet": "u",
};
const STARTS = [
  "February 2027, when we open",
  "Spring 2027",
  "Summer or Fall 2027",
  "Just exploring for now",
];
const DRIVES = ["Under 15 minutes", "15 to 30 minutes", "More than 30 minutes"];
const HEARD = [
  "Facebook or Instagram",
  "Email from CFD",
  "Friend or family",
  "Doctor or school",
  "Google",
  "Other",
];

const GENERIC = "Something went wrong. Please try again or call us at 973-830-9248.";
const UNAVAILABLE = "Pre-registration cannot be sent right now. Please try again or call us at 973-830-9248.";

function sendJson(res, status, obj) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(obj));
}

function fail(res, status, error) {
  sendJson(res, status, { ok: false, error: error });
}

function wantsJson(req) {
  const accept = String((req.headers && req.headers.accept) || "");
  const type = String((req.headers && req.headers["content-type"]) || "");
  return accept.includes("application/json") || type.includes("application/json");
}

function succeed(req, res, programCode) {
  if (!wantsJson(req)) {
    res.statusCode = 303;
    res.setHeader("Location", "/fairfield-thank-you?p=" + programCode);
    res.setHeader("Cache-Control", "no-store");
    res.end();
    return;
  }
  sendJson(res, 200, { ok: true, program_code: programCode });
}

function webhookTarget() {
  const raw = process.env.CRM_FAIRFIELD_WEBHOOK_URL;
  if (raw == null || String(raw).trim() === "") return { missing: true };
  let url;
  try {
    url = new URL(String(raw).trim());
  } catch (err) {
    return { invalid: true };
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return { invalid: true };
  return { href: url.toString() };
}

function asString(value) {
  if (value == null) return "";
  if (Array.isArray(value)) return null;
  return String(value);
}

function clean(value, max) {
  const raw = asString(value);
  if (raw == null) return null;
  const stripped = raw.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim();
  return stripped.length > max ? stripped.slice(0, max) : stripped;
}

function validName(value) {
  return /^[\p{L}\p{M}][\p{L}\p{M}'’.\- ]{0,59}$/u.test(value);
}

async function readBody(req) {
  if (req.body != null && req.body !== "") {
    if (Buffer.isBuffer(req.body)) return req.body.toString("utf8");
    if (typeof req.body === "object") return req.body;
    return String(req.body);
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 20000) {
      const err = new Error("too large");
      err.status = 413;
      throw err;
    }
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks).toString("utf8");
}

function parseBody(raw, contentType) {
  if (raw && typeof raw === "object") return raw;
  const text = String(raw || "");
  if (!text.trim()) return {};
  const type = String(contentType || "");
  if (type.includes("application/json") || text.trim().charAt(0) === "{") {
    return JSON.parse(text);
  }
  return querystring.parse(text);
}

function field(body, key, max) {
  if (!Object.prototype.hasOwnProperty.call(body, key)) return "";
  return clean(body[key], max);
}

async function handler(req, res) {
  if (!req || req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return fail(res, 405, "Method not allowed.");
  }

  let body;
  try {
    const raw = await readBody(req);
    body = parseBody(raw, req.headers && req.headers["content-type"]);
  } catch (err) {
    if (err && err.status === 413) return fail(res, 413, GENERIC);
    return fail(res, 400, GENERIC);
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) return fail(res, 400, GENERIC);

  const company = field(body, "company", 200);
  if (company == null) return fail(res, 400, GENERIC);
  if (company !== "") {
    console.error("Fairfield pre-registration honeypot tripped. Submission was not forwarded.");
    return succeed(req, res, "u");
  }

  const first = field(body, "parent_first_name", 60);
  const last = field(body, "parent_last_name", 60);
  const email = field(body, "email", 200);
  const phone = field(body, "phone", 40);
  const zip = field(body, "zip", 10);
  const age = field(body, "child_age", 20);
  const program = field(body, "program", 80);
  const start = field(body, "start", 80);
  const drive = field(body, "drive_time", 40);
  const heard = field(body, "heard", 40);
  const notesRaw = asString(body.notes);
  if ([first, last, email, phone, zip, age, program, start, drive, heard, notesRaw].includes(null)) {
    return fail(res, 400, GENERIC);
  }
  const notes = notesRaw.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim();

  if (!validName(first)) return fail(res, 400, "Enter a parent first name.");
  if (!validName(last)) return fail(res, 400, "Enter a parent last name.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || /[<>]/.test(email)) {
    return fail(res, 400, "Enter a valid email.");
  }
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15) return fail(res, 400, "Enter a mobile phone number.");
  if (!/^\d{5}$/.test(zip)) return fail(res, 400, "Enter a 5 digit ZIP code.");
  if (!AGES.includes(age)) return fail(res, 400, "Choose the child's age.");
  if (!Object.prototype.hasOwnProperty.call(PROGRAMS, program)) return fail(res, 400, "Choose a program.");
  if (!STARTS.includes(start)) return fail(res, 400, "Choose when you would like to start.");
  if (!DRIVES.includes(drive)) return fail(res, 400, "Choose how far Fairfield is from you.");
  if (heard && !HEARD.includes(heard)) return fail(res, 400, "Choose how you heard about us, or leave it blank.");
  if (notes.length > 300) return fail(res, 400, "Notes must be 300 characters or fewer.");

  let eventId = field(body, "event_id", 80);
  if (eventId == null) eventId = "";
  if (!/^[A-Za-z0-9_-]{8,80}$/.test(eventId)) eventId = randomUUID();

  const smsRaw = body.sms_consent;
  const sms = smsRaw === true || smsRaw === "true" || smsRaw === "on" || smsRaw === "yes" || smsRaw === "1";

  const payload = {
    source: "fairfield_preregister",
    parent_first_name: first,
    parent_last_name: last,
    email: email.toLowerCase(),
    phone: phone,
    zip: zip,
    child_age: age,
    program: program,
    program_code: PROGRAMS[program],
    start: start,
    drive_time: drive,
    heard: heard,
    notes: notes,
    sms_consent: sms,
    utm_source: field(body, "utm_source", 120) || "",
    utm_medium: field(body, "utm_medium", 120) || "",
    utm_campaign: field(body, "utm_campaign", 120) || "",
    utm_content: field(body, "utm_content", 120) || "",
    utm_term: field(body, "utm_term", 120) || "",
    fbclid: field(body, "fbclid", 256) || "",
    _fbc: field(body, "_fbc", 256) || "",
    _fbp: field(body, "_fbp", 256) || "",
    event_id: eventId,
    page_url: field(body, "page_url", 1000) || "",
    submitted_at: new Date().toISOString(),
  };

  const target = webhookTarget();
  if (target.missing) {
    console.error("CRM_FAIRFIELD_WEBHOOK_URL is not set. Fairfield pre-registration was not forwarded.");
    return fail(res, 503, UNAVAILABLE);
  }
  if (target.invalid) {
    console.error("CRM_FAIRFIELD_WEBHOOK_URL is not a valid http(s) URL. Fairfield pre-registration was not forwarded.");
    return fail(res, 503, UNAVAILABLE);
  }

  let webhookRes;
  try {
    webhookRes = await fetch(target.href, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      redirect: "follow",
      signal: AbortSignal.timeout(10000),
    });
  } catch (err) {
    console.error("Fairfield pre-registration webhook request failed.");
    return fail(res, 502, GENERIC);
  }
  if (!webhookRes.ok) {
    console.error("Fairfield pre-registration webhook returned status " + webhookRes.status + ".");
    return fail(res, 502, GENERIC);
  }

  return succeed(req, res, PROGRAMS[program]);
}

module.exports = handler;
