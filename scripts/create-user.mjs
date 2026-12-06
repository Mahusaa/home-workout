// Create (or reset the password of) an account from your own terminal.
// The password is typed by you, hidden, and only its scrypt hash is stored.
// Usage:  bun run user:create you@example.com "Your Name"
import { randomBytes, scrypt as _scrypt } from "node:crypto";
import { promisify } from "node:util";
import { neon } from "@neondatabase/serverless";

const scrypt = promisify(_scrypt);
const [email0, name = ""] = process.argv.slice(2);
const email = (email0 || "").trim().toLowerCase();
if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
  console.error('usage: bun run user:create you@example.com "Your Name"');
  process.exit(1);
}

function askHidden(q) {
  return new Promise((resolve) => {
    process.stdout.write(q);
    const stdin = process.stdin;
    let buf = "";
    stdin.setRawMode?.(true);
    stdin.resume();
    stdin.setEncoding("utf8");
    const on = (ch) => {
      if (ch === "\r" || ch === "\n" || ch === "\u0004") {
        stdin.setRawMode?.(false);
        stdin.pause();
        stdin.off("data", on);
        process.stdout.write("\n");
        resolve(buf);
      } else if (ch === "\u0003") process.exit(130);
      else if (ch === "\u007f" || ch === "\b") buf = buf.slice(0, -1);
      else buf += ch;
    };
    stdin.on("data", on);
  });
}

const pw = await askHidden("Password (min 8 chars): ");
const pw2 = await askHidden("Repeat password: ");
if (pw.length < 8 || pw !== pw2) {
  console.error(pw !== pw2 ? "Passwords don't match." : "Password too short.");
  process.exit(1);
}
const salt = randomBytes(16);
const key = await scrypt(pw, salt, 64);
const hash = `scrypt$${salt.toString("base64")}$${key.toString("base64")}`;

const sql = neon(process.env.DATABASE_URL);
const rows = await sql`
  insert into workout_users (email, name, password_hash) values (${email}, ${name}, ${hash})
  on conflict (email) do update set password_hash = excluded.password_hash,
    name = case when excluded.name = '' then workout_users.name else excluded.name end
  returning email, (xmax = 0) as created`;
console.log(rows[0].created ? `✓ Account created for ${rows[0].email}` : `✓ Password updated for ${rows[0].email}`);
