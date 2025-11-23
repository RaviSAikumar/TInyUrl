const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const pool = require("./db");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

const linksRouter = require("./routes/links");
app.use("/api/links", linksRouter);

app.get("/healthz", (req, res) => {
  res.status(200).json({
    ok: true,
    version: "1.0",
  });
});

app.get("/:code", async (req, res) => {
  const { code } = req.params;

  try {
    const result = await pool.query("SELECT * FROM links WHERE code = $1", [
      code,
    ]);

    if (result.rows.length === 0) {
      return res.status(404).send("Short link not found");
    }

    const link = result.rows[0];

    await pool.query(
      "UPDATE links SET total_clicks = total_clicks + 1, last_clicked = NOW() WHERE code = $1",
      [code]
    );

    return res.redirect(302, link.target_url);
  } catch (error) {
    console.error(error);
    return res.status(500).send("Server error");
  }
});

app.get("/db-test", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");
    res.json({ time: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/", (req, res) => {
  res.send("TinyLink Backend Running");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port http://localhost:${PORT}`);
});
