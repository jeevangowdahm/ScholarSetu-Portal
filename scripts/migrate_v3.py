import sqlite3

conn = sqlite3.connect('data/database/scholarsetu_greenfield.db')
c = conn.cursor()

c.execute("PRAGMA table_info(users)")
existing_cols = [r[1] for r in c.fetchall()]

new_cols = [
    ("phone", "TEXT"),
    ("phone_verified", "BOOLEAN DEFAULT 0"),
    ("phone_otp_hash", "TEXT"),
    ("phone_otp_expiry", "DATETIME"),
    ("phone_otp_attempts", "INTEGER DEFAULT 0"),
    ("email_verification_token", "TEXT"),
    ("avatar_url", "TEXT")
]

for col_name, col_type in new_cols:
    if col_name not in existing_cols:
        c.execute(f"ALTER TABLE users ADD COLUMN {col_name} {col_type}")
        print(f"Added column {col_name} to users")

conn.commit()
conn.close()
print("Migration completed successfully.")
