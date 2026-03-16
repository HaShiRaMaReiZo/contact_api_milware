const { z } = require("zod");
const { getPool } = require("../db/client");

const contactSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1),
  phones: z.array(z.string()).default([]),
  emails: z.array(z.string()).optional().default([]),
});

const payloadSchema = z.object({
  userId: z.string().min(1),
  contacts: z.array(contactSchema),
});

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    res.statusCode = 405;
    res.setHeader("Allow", "POST");
    return res.json({ error: "Method Not Allowed" });
  }

  const apiKey = req.headers["x-api-key"] || req.headers["X-API-Key"];
  if (!process.env.API_KEY || apiKey !== process.env.API_KEY) {
    res.statusCode = 401;
    return res.json({ error: "Unauthorized" });
  }

  let body;
  try {
    body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
  } catch (e) {
    res.statusCode = 400;
    return res.json({ error: "Invalid JSON body" });
  }

  const parseResult = payloadSchema.safeParse(body);
  if (!parseResult.success) {
    res.statusCode = 400;
    return res.json({ error: "Invalid payload", details: parseResult.error.errors });
  }

  const { userId, contacts } = parseResult.data;

  const pool = getPool();
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    await client.query("DELETE FROM contacts WHERE user_id = $1", [userId]);

    if (contacts.length > 0) {
      const insertText =
        "INSERT INTO contacts (user_id, device_contact_id, name, phones, emails) VALUES " +
        contacts
          .map(
            (_c, idx) =>
              `($1, $${idx * 4 + 2}, $${idx * 4 + 3}, $${idx * 4 + 4}, $${idx * 4 + 5})`
          )
          .join(", ");

      const values = [];
      values.push(userId);

      for (const c of contacts) {
        values.push(c.id || null);
        values.push(c.name);
        values.push(c.phones || []);
        values.push(c.emails || []);
      }

      await client.query(insertText, values);
    }

    await client.query("COMMIT");

    res.statusCode = 201;
    return res.json({ success: true, stored: contacts.length });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Error storing contacts", err);
    res.statusCode = 500;
    return res.json({ error: "Internal Server Error" });
  } finally {
    client.release();
  }
};

