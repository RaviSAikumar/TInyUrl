const express = require("express");
const pool = require("../db");

const router = express.Router();

// Function to generate random code
function generateCode() {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

// Validate URL format
function isValidUrl(url) {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

// POST /api/links  → Create new short link
router.post("/", async (req, res) => {
  try {
    const { url, code } = req.body;

    // Check URL
    if (!url || !isValidUrl(url)) {
      return res.status(400).json({ error: "Invalid URL" });
    }

    let shortCode = code;

    // If custom code is provided, validate it
    if (shortCode) {
      const regex = /^[A-Za-z0-9]{6,8}$/;
      if (!regex.test(shortCode)) {
        return res
          .status(400)
          .json({ error: "Code must be 6-8 alphanumeric characters" });
      }

      // Check if custom code already exists
      const exists = await pool.query("SELECT * FROM links WHERE code=$1", [
        shortCode,
      ]);
      if (exists.rows.length > 0) {
        return res.status(409).json({ error: "Code already taken" });
      }
    } else {
      // Auto-generate code until a unique one is found
      let isUnique = false;

      while (!isUnique) {
        const tempCode = generateCode();
        const exists = await pool.query("SELECT * FROM links WHERE code=$1", [
          tempCode,
        ]);

        if (exists.rows.length === 0) {
          shortCode = tempCode;
          isUnique = true;
        }
      }
    }

    // Insert into database
    const result = await pool.query(
      "INSERT INTO links (code, target_url) VALUES ($1, $2) RETURNING *",
      [shortCode, url]
    );

    return res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// GET /api/links  → List all links
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM links ORDER BY created_at DESC"
    );

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// GET /api/links/:code → Get stats for a single link
router.get("/:code", async (req, res) => {
  try {
    const { code } = req.params;

    const result = await pool.query("SELECT * FROM links WHERE code = $1", [
      code,
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Link not found" });
    }

    return res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/:code", async (req, res) => {
  try {
    const { code } = req.params;

    const result = await pool.query("SELECT * FROM links WHERE code = $1", [
      code,
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Link not found" });
    }

    return res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

router.delete("/:code", async (req, res) => {
  try {
    const { code } = req.params;

    // Check if code exists
    const result = await pool.query("SELECT * FROM links WHERE code = $1", [
      code,
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Link not found" });
    }

    // Delete link
    await pool.query("DELETE FROM links WHERE code = $1", [code]);

    return res.status(200).json({ message: "Link deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
