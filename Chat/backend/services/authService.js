const db = require("../database");
const crypto = require("crypto");

const authSecret = process.env.AUTH_SECRET || "edubot-default-secret";
const tokenExpirySeconds = 60 * 60 * 24; // 24 saat

function base64UrlEncode(value) {
  return Buffer.from(value)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function base64UrlDecode(value) {
  let base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  while (base64.length % 4 !== 0) {
    base64 += "=";
  }
  return Buffer.from(base64, "base64").toString("utf8");
}

function hashPassword(password, salt = null) {
  const usedSalt = salt || crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, usedSalt, 64).toString("hex");
  return { salt: usedSalt, hash };
}

function generateVerificationCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function createToken(payload) {
  const exp = Math.floor(Date.now() / 1000) + tokenExpirySeconds;
  const data = JSON.stringify({ ...payload, exp });
  const signature = crypto.createHmac("sha256", authSecret).update(data).digest("base64url");
  return `${base64UrlEncode(data)}.${signature}`;
}

function verifyToken(token) {
  try {
    const [dataPart, signaturePart] = token.split(".");
    const data = JSON.parse(base64UrlDecode(dataPart));
    const expectedSignature = crypto.createHmac("sha256", authSecret).update(dataPart).digest("base64url");

    if (signaturePart !== expectedSignature) {
      return null;
    }

    if (data.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }

    return data;
  } catch (error) {
    return null;
  }
}

function addUser({ email, password }) {
  return new Promise((resolve, reject) => {
    const verificationCode = generateVerificationCode();
    const { salt, hash } = hashPassword(password);

    db.run(
      `INSERT INTO users (email, password, verification_code) VALUES (?, ?, ?)`,
      [email, `${salt}:${hash}`, verificationCode],
      function(err) {
        if (err) {
          if (err.code === 'SQLITE_CONSTRAINT') {
            reject(new Error("Bu e-posta adresi zaten kayıtlı."));
          } else {
            reject(err);
          }
          return;
        }

        resolve({
          user: { id: this.lastID, email, verified: false },
          verificationCode
        });
      }
    );
  });
}

function verifyEmailCode(email, code) {
  return new Promise((resolve, reject) => {
    db.get(
      `SELECT * FROM users WHERE email = ? AND verification_code = ?`,
      [email, code],
      (err, row) => {
        if (err) {
          reject(err);
          return;
        }

        if (!row) {
          reject(new Error("Geçersiz doğrulama kodu."));
          return;
        }

        db.run(
          `UPDATE users SET verified = 1, verification_code = NULL WHERE id = ?`,
          [row.id],
          (err) => {
            if (err) {
              reject(err);
              return;
            }

            resolve({ id: row.id, email: row.email, verified: true });
          }
        );
      }
    );
  });
}

function authenticateUser(email, password) {
  return new Promise((resolve, reject) => {
    db.get(
      `SELECT * FROM users WHERE email = ?`,
      [email],
      (err, row) => {
        if (err) {
          reject(err);
          return;
        }

        if (!row) {
          reject(new Error("Kullanıcı bulunamadı."));
          return;
        }

        if (!row.verified) {
          reject(new Error("Hesabınız henüz doğrulanmamış."));
          return;
        }

        const [salt, storedHash] = row.password.split(":");
        const { hash } = hashPassword(password, salt);

        if (hash !== storedHash) {
          reject(new Error("Geçersiz şifre."));
          return;
        }

        const token = createToken({ userId: row.id, email: row.email });
        resolve({ token, user: { id: row.id, email: row.email } });
      }
    );
  });
}

function getUserFromToken(token) {
  const payload = verifyToken(token);
  if (!payload) return null;

  return new Promise((resolve, reject) => {
    db.get(
      `SELECT id, email, verified FROM users WHERE id = ?`,
      [payload.userId],
      (err, row) => {
        if (err) {
          reject(err);
          return;
        }
        resolve(row || null);
      }
    );
  });
}

function resendVerificationCode(email) {
  return new Promise((resolve, reject) => {
    const newCode = generateVerificationCode();

    db.run(
      `UPDATE users SET verification_code = ? WHERE email = ? AND verified = 0`,
      [newCode, email],
      function(err) {
        if (err) {
          reject(err);
          return;
        }

        if (this.changes === 0) {
          reject(new Error("Kullanıcı bulunamadı veya zaten doğrulanmış."));
          return;
        }

        resolve({ verificationCode: newCode });
      }
    );
  });
}

module.exports = {
  addUser,
  verifyEmailCode,
  authenticateUser,
  getUserFromToken,
  resendVerificationCode
};