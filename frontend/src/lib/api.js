const base = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
export const image = (path) =>
  path
    ? base + "/storage/" + path.split("/").map(encodeURIComponent).join("/")
    : undefined;

export async function api(path, method = "GET", data) {
  const headers = {
    Accept: "application/json",
    "X-Requested-With": "XMLHttpRequest",
  };
  const options = { headers, credentials: "include", cache: "no-store" };
  if (method !== "GET") {
    const tokenResponse = await fetch(base + "/sanctum/csrf-cookie", options);
    const token = document.cookie
      .split("; ")
      .find((c) => c.startsWith("XSRF-TOKEN="));
    if (!tokenResponse.ok || !token) throw new Error("CSRF");
    headers["X-XSRF-TOKEN"] = decodeURIComponent(token.slice(11));
    if (data instanceof FormData) {
      if (method !== "POST") {
        data.set("_method", method);
        method = "POST";
      }
      options.body = data;
    } else if (data) {
      headers["Content-Type"] = "application/json";
      options.body = JSON.stringify(data);
    }
  }
  const response = await fetch(base + "/api/" + path, { ...options, method });
  if (response.status === 204) return null;
  const result = await response.json();
  if (!response.ok)
    throw Object.assign(
      new Error(
        Object.values(result.errors || {})
          .flat()
          .join(" ") || result.message,
      ),
      { status: response.status },
    );
  return result;
}
