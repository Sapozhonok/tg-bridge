export default async function handler(req, res) {
  const path = req.url.replace(/^\/api\/proxy/, "");
  const targetUrl = "https" + "://" + "api.telegram.org" + path;

  const headers = { ...req.headers };
  delete headers.host;
  delete headers["x-forwarded-host"];

  const response = await fetch(targetUrl, {
    method: req.method,
    headers: headers,
    body: req.method !== "GET" && req.method !== "HEAD" ? JSON.stringify(req.body) : undefined,
  });

  const data = await response.text();
  res.status(response.status).send(data);
}
