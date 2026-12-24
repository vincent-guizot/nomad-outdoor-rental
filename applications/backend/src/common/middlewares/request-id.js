const crypto = require("node:crypto");

/** Ambil X-Request-Id dari klien (kalau valid) atau buat baru, lalu kirim balik di header. */
function requestId() {
  return (req, res, next) => {
    const incoming = req.get("x-request-id");
    req.requestId =
      incoming && /^[\w.-]{1,100}$/.test(incoming)
        ? incoming
        : `req_${crypto.randomBytes(8).toString("hex")}`;
    res.set("X-Request-Id", req.requestId);
    next();
  };
}

module.exports = { requestId };
