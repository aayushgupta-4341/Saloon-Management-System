// Every API answers in the same shape: { success, message, data }
function ok(res, data = null, message = "OK", status = 200) {
  return res.status(status).json({ success: true, message, data });
}

function fail(res, status, message) {
  return res.status(status).json({ success: false, message });
}

module.exports = { ok, fail };
