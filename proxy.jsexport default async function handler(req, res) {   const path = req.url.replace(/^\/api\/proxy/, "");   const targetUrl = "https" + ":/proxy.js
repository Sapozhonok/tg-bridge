export default async function handler(req, res) {
  const { path = "" } = req.query;
  const cleanPath = Array.isArray(path) ? path.join("/") : path;
  const urlObj = new URL(req.url, `http://${req.headers.host}`);
  urlObj.searchParams.delete("path");

  const targetUrl = "https" + "://" + "api.telegram.org/" + cleanPath + urlObj.search;

  const headers = { ...req.headers };
  delete headers.host;
  delete headers["x-forwarded-host"];
  delete headers["content-length"];

  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  const rawBody = chunks.length > 0 ? Buffer.concat(chunks) : undefined;

  const response = await fetch(targetUrl, {
    method: req.method,
    headers,
    body: req.method !== "GET" && req.method !== "HEAD" ? rawBody : undefined,
  });

  const buffer = Buffer.from(await response.arrayBuffer());
  res.status(response.status);
  response.headers.forEach((value, key) => {
    if (key.toLowerCase() !== "content-encoding" && key.toLowerCase() !== "transfer-encoding") {
      res.setHeader(key, value);
    }
  });
  res.send(buffer);
}
