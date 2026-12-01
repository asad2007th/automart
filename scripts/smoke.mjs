import assert from "node:assert/strict";

const base = process.env.AUTOMART_TEST_URL ?? "http://127.0.0.1:3218";
const target = new URL(base);
assert.ok(["localhost", "127.0.0.1"].includes(target.hostname), "Use the isolated local test server.");

function client() {
  const cookies = new Map();
  return async (path, { method = "GET", json, form } = {}) => {
    const headers = { Cookie: [...cookies].map(([name, value]) => name + "=" + value).join("; ") };
    if (json !== undefined) headers["Content-Type"] = "application/json";
    const response = await fetch(new URL(path, base), {
      method, headers, redirect: "manual", body: json === undefined ? form : JSON.stringify(json),
    });
    for (const cookie of response.headers.getSetCookie()) {
      const pair = cookie.split(";", 1)[0];
      const split = pair.indexOf("=");
      cookies.set(pair.slice(0, split), pair.slice(split + 1));
    }
    return response;
  };
}

async function check(label, responsePromise, expected) {
  const response = await responsePromise;
  const type = response.headers.get("content-type") ?? "";
  const result = type.includes("application/json") ? await response.json() : await response.text();
  assert.equal(response.status, expected, label + (typeof result === "object" ? " " + JSON.stringify(result) : ""));
  console.log(label, response.status);
  return { result, location: response.headers.get("location") };
}

async function authenticate(request, email, password) {
  const { csrfToken } = await (await request("/api/auth/csrf")).json();
  return request("/api/auth/callback/credentials", {
    method: "POST",
    form: new URLSearchParams({ email, password, csrfToken, callbackUrl: base + "/dashboard" }),
  });
}

assert.ok(process.env.AUTOMART_TEST_ADMIN_PASSWORD && process.env.AUTOMART_TEST_USER_PASSWORD, "Set the two local seed passwords in the test process.");
const guest = client();
const user = client();
const admin = client();

await check("GET /", guest("/"), 200);
await check("GET /cars", guest("/cars"), 200);
await check("GET /register", guest("/register"), 200);
const { result: list } = await check("GET /api/cars", guest("/api/cars"), 200);
assert.equal(list.pagination.totalCars, 20);
const car = list.data[0];
const { result: page2 } = await check("GET /api/cars?page=2", guest("/api/cars?page=2"), 200);
assert.equal(page2.pagination.page, 2);
assert.equal(page2.data.length, 10);
assert.ok(page2.data.every((item) => !list.data.some((first) => first.id === item.id)));
for (const [query, checkCar] of [
  ["q=Toyota", (item) => item.make === "Toyota"],
  ["fuelType=PETROL", (item) => item.fuelType === "PETROL"],
  ["minPrice=1000000", (item) => item.price >= 1000000],
  ["sortBy=price&sortOrder=asc", (item, index, cars) => index === 0 || item.price >= cars[index - 1].price],
]) {
  const { result } = await check("GET /api/cars?" + query, guest("/api/cars?" + query), 200);
  assert.ok(result.data.length && result.data.every(checkCar));
}
await check("Invalid fuel", guest("/api/cars?fuelType=INVALID"), 400);
await check("Invalid page", guest("/api/cars?page=0"), 400);
await check("GET /api/categories", guest("/api/categories"), 200);
await check("Car detail page", guest("/cars/" + car.id), 200);
await check("Invalid car ID", guest("/api/cars/bad"), 400);
await check("Missing car", guest("/api/cars/000000000000000000000000"), 404);
const redirect = await check("Guest /admin", guest("/admin"), 307);
assert.equal(new URL(redirect.location, base).searchParams.get("callbackUrl"), "/admin");
await check("Guest POST /api/cars", guest("/api/cars", { method: "POST", json: {} }), 401);
await check("Guest favourites", guest("/api/favourites"), 401);

async function submitForm(request, path, fields) {
  const markup = await (await request(path)).text();
  const form = new FormData();
  // Submit the progressive-enhancement form using React's rendered action fields.
  for (const match of markup.matchAll(/<input type="hidden" name="([^"]+)"(?: value="([^"]*)")?\s*\/>/g)) {
    const [, name, value = ""] = match;
    form.append(name, value.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, "&"));
  }
  assert.ok([...form.keys()].some((name) => name.startsWith("$ACTION_REF_")));
  for (const [name, value] of Object.entries(fields)) form.set(name, value);
  return request(path, { method: "POST", form });
}

const registration = client();
const address = "smoke-" + crypto.randomUUID() + "@example.test";
const registrationPassword = crypto.randomUUID();
const account = { name: "Integration Test", email: address, password: registrationPassword };
const invalidRegistration = await check("Invalid registration", submitForm(registration, "/register", { ...account, password: "short" }), 200);
assert.match(invalidRegistration.result, /at least 8 characters/);
const registered = await check("Valid registration", submitForm(registration, "/register", { ...account, role: "ADMIN" }), 303);
assert.match(registered.location, /\/login\?registered=1/);
const duplicate = await check("Duplicate registration", submitForm(registration, "/register", account), 200);
assert.match(duplicate.result, /already uses this email/);
await check("New account login", authenticate(registration, address, registrationPassword), 302);
const newSession = await (await registration("/api/auth/session")).json();
assert.equal(newSession.user.role, "USER");

const failed = await authenticate(guest, "user@automart.com", "incorrect");
assert.match(failed.headers.get("location") ?? "", /CredentialsSignin/);
console.log("Wrong password rejected", failed.status);
for (const [request, address, password, role] of [
  [user, "user@automart.com", process.env.AUTOMART_TEST_USER_PASSWORD, "USER"],
  [admin, "admin@automart.com", process.env.AUTOMART_TEST_ADMIN_PASSWORD, "ADMIN"],
]) {
  await check(role + " credentials", authenticate(request, address, password), 302);
  const { result } = await check(role + " session", request("/api/auth/session"), 200);
  assert.equal(result.user.role, role);
  assert.equal(result.user.email, address);
  assert.ok(!("passwordHash" in result.user));
}

await check("USER dashboard", user("/dashboard"), 200);
await check("USER /admin", user("/admin"), 307);
await check("ADMIN dashboard", admin("/admin"), 200);
await check("ADMIN add car page", admin("/admin/cars/new"), 200);
await check("Signed-in redirect from login", user("/login"), 307);

const carPath = "/api/cars/" + car.id;
for (const [method, path] of [["POST", "/api/cars"], ["PATCH", carPath], ["DELETE", carPath]]) {
  await check("USER " + method + " " + path, user(path, { method }), 403);
}
const { result: created } = await check("ADMIN create car", admin("/api/cars", {
  method: "POST",
  json: { title: "HTTP smoke test", make: "Test", model: "Temporary", description: "Temporary test listing", year: 2024, price: 20000, mileage: 0, transmission: "MANUAL", fuelType: "PETROL" },
}), 201);
const createdPath = "/api/cars/" + created.data.id;
try {
  await check("ADMIN invalid update", admin(createdPath, { method: "PATCH", json: { price: -1 } }), 400);
  const { result } = await check("ADMIN update car", admin(createdPath, { method: "PATCH", json: { price: 21000 } }), 200);
  assert.equal(result.data.price, 21000);
} finally {
  await check("ADMIN delete car", admin(createdPath, { method: "DELETE" }), 200);
}
await check("Deleted car", guest(createdPath), 404);

const favouritePath = "/api/favourites/" + car.id;
await check("Add favourite", user(favouritePath, { method: "PUT" }), 200);
await check("Repeat favourite", user(favouritePath, { method: "PUT" }), 200);
const { result: saved } = await check("USER list favourites", user("/api/favourites"), 200);
assert.equal(saved.data.filter(({ carId }) => carId === car.id).length, 1);
const { result: separate } = await check("Separate account favourites", admin("/api/favourites"), 200);
assert.ok(!separate.data.some(({ carId }) => carId === car.id));
await check("Separate account remove", admin(favouritePath, { method: "DELETE" }), 200);
const stillSaved = await (await user("/api/favourites")).json();
assert.ok(stillSaved.data.some(({ carId }) => carId === car.id));
await check("Remove favourite", user(favouritePath, { method: "DELETE" }), 200);

await check("Invalid enquiry", user("/api/enquiries", { method: "POST", json: { carId: car.id, message: "Hi" } }), 400);
const { result: inquiry } = await check("ADMIN create own enquiry", admin("/api/enquiries", {
  method: "POST", json: { carId: car.id, message: "Integration test enquiry from admin" },
}), 201);
const { result: userInquiry } = await check("USER create enquiry", user("/api/enquiries", {
  method: "POST", json: { carId: car.id, message: "Integration test enquiry from customer", userId: inquiry.data.userId },
}), 201);
assert.equal(userInquiry.data.carId, car.id);
assert.notEqual(userInquiry.data.userId, inquiry.data.userId);
await check("USER own enquiry", user("/api/enquiries/" + userInquiry.data.id), 200);
await check("USER another account's enquiry", user("/api/enquiries/" + inquiry.data.id), 404);
const statusPath = "/api/enquiries/" + userInquiry.data.id;
await check("USER update enquiry status", user(statusPath, { method: "PATCH", json: { status: "CONTACTED" } }), 403);
await check("ADMIN list enquiries", admin("/api/enquiries"), 200);
const { result: updated } = await check("ADMIN update enquiry status", admin(statusPath, { method: "PATCH", json: { status: "CONTACTED" } }), 200);
assert.equal(updated.data.status, "CONTACTED");

await check("Guest seller form redirect", guest("/sell-car"), 307);
await check("USER seller form", user("/sell-car"), 200);
const marker = "HTTP smoke " + crypto.randomUUID();
const invalidSeller = await check("Invalid seller request", submitForm(user, "/sell-car", {
  title: marker, price: 1500000, year: 2023, phone: "bad",
}), 200);
assert.match(invalidSeller.result, /valid phone number/);
const seller = await check("Seller request action", submitForm(user, "/sell-car", {
  title: marker, price: 1500000, year: 2023, phone: "03000000000",
}), 200);
assert.match(seller.result, /listing request was sent/);
const message = await check("Contact message action", submitForm(user, "/contact", { message: marker }), 200);
assert.match(message.result, /message was sent/);
const enquiry = await check("Car enquiry action", submitForm(user, "/contact?car=" + car.id, {
  carId: car.id, message: marker,
}), 200);
assert.match(enquiry.result, /enquiry was sent/);
const { result: newDashboard } = await check("Admin sees form submissions", admin("/admin"), 200);
assert.ok(newDashboard.split(marker).length >= 4);
await check("USER favourites page", user("/favourites"), 200);

const { csrfToken } = await (await user("/api/auth/csrf")).json();
await check("Sign out", user("/api/auth/signout", { method: "POST", form: new URLSearchParams({ csrfToken, callbackUrl: base + "/" }) }), 302);
await check("Dashboard after sign out", user("/dashboard"), 307);
console.log("All HTTP smoke checks passed.");
