const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const usersFilePath = path.join(__dirname, "../data/users.json");
const authSecret = process.env.AUTH_SECRET || "edubot-default-secret";
const tokenExpirySeconds = 60 * 60 * 24; // 24 saat

function loadUsers() {
  try {
    const raw = fs.readFileSync(usersFilePath, "utf8");
    return JSON.parse(raw);
  } catch (error) {
    return [];
  }
}

function saveUsers(users) {
  fs.writeFileSync(usersFilePath, JSON.stringify(users, null, 2), "utf8");
}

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
  const signature = crypto.createHmac("sha256", authSecret).update(data).digest("hex");
  return `${base64UrlEncode(data)}.${signature}`;
}

function verifyToken(token) {
  if (!token || typeof token !== "string") return null;

  const [payloadPart, signature] = token.split(".");
  if (!payloadPart || !signature) return null;

  const payloadJson = base64UrlDecode(payloadPart);
  const expectedSignature = crypto.createHmac("sha256", authSecret).update(payloadJson).digest("hex");

  if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))) {
    return null;
  }

  const payload = JSON.parse(payloadJson);
  if (payload.exp < Math.floor(Date.now() / 1000)) {
    return null;
  }

  return payload;
}

function getSafeUser(user) {
  return {
    id: user.id,
    email: user.email,
    verified: user.verified,
    createdAt: user.createdAt
  };
}

function addUser({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail || !password) {
    throw new Error("Email ve parola gereklidir.");
  }

  const users = loadUsers();
  if (users.some((user) => user.email === normalizedEmail)) {
    throw new Error("Bu e-posta adresiyle zaten kayıtlı bir kullanıcı var.");
  }

  const { salt, hash } = hashPassword(password);
  const verificationCode = generateVerificationCode();
  const user = {
    id: crypto.randomUUID(),
    email: normalizedEmail,
    passwordHash: hash,
    passwordSalt: salt,
    verified: false,
    verificationCode,
    createdAt: new Date().toISOString()
  };

  users.push(user);
  saveUsers(users);

  return {
    user: getSafeUser(user),
    verificationCode
  };
}

function verifyEmailCode(email, code) {
  const normalizedEmail = email.trim().toLowerCase();
  const users = loadUsers();
  const user = users.find((item) => item.email === normalizedEmail);

  if (!user) {
    throw new Error("Kullanıcı bulunamadı.");
  }

  if (user.verified) {
    return getSafeUser(user);
  }

  if (user.verificationCode !== code) {
    throw new Error("Doğrulama kodu geçersiz.");
  }

  user.verified = true;
  delete user.verificationCode;
  saveUsers(users);
  return getSafeUser(user);
}

function authenticateUser(email, password) {
  const normalizedEmail = email.trim().toLowerCase();
  const users = loadUsers();
  const user = users.find((item) => item.email === normalizedEmail);

  if (!user) {
    throw new Error("Kullanıcı bulunamadı.");
  }

  const { hash } = hashPassword(password, user.passwordSalt);
  if (hash !== user.passwordHash) {
    throw new Error("Parola hatalı.");
  }

  if (!user.verified) {
    throw new Error("Hesap doğrulanmamış. Lütfen doğrulama kodunu kullanın.");
  }

  return {
    token: createToken({ userId: user.id }),
    user: getSafeUser(user)
  };
}

function getUserFromToken(token) {
  const payload = verifyToken(token);
  if (!payload || !payload.userId) {
    return null;
  }

  const users = loadUsers();
  const user = users.find((item) => item.id === payload.userId);
  if (!user) return null;
  return getSafeUser(user);
}

function resendVerificationCode(email) {
  const normalizedEmail = email.trim().toLowerCase();
  const users = loadUsers();
  const user = users.find((item) => item.email === normalizedEmail);

  if (!user) {
    throw new Error("Kullanıcı bulunamadı.");
  }

  if (user.verified) {
    throw new Error("Hesap zaten doğrulanmış.");
  }

  user.verificationCode = generateVerificationCode();
  saveUsers(users);
  return {
    user: getSafeUser(user),
    verificationCode: user.verificationCode
  };
}

module.exports = {
  addUser,
  verifyEmailCode,
  authenticateUser,
  getUserFromToken,
  resendVerificationCode
};
