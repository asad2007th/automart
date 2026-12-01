export function credentials(email: unknown, password: unknown) {
  if (typeof email !== "string" || typeof password !== "string") return null;
  email = email.trim().toLowerCase();
  if (typeof email !== "string" || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  if (!password || Buffer.byteLength(password, "utf8") > 72) return null;
  return { email, password };
}

export function callbackPath(value: unknown) {
  if (typeof value !== "string" || !/^\/(?:dashboard|admin|favourites|cars|contact|sell-car)(?:[/?]|$)/.test(value)) {
    return "/dashboard";
  }
  const url = new URL(value, "https://automart.invalid");
  return url.origin === "https://automart.invalid" ? url.pathname + url.search : "/dashboard";
}
