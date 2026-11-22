import sqlite3
import sys
sys.path.insert(0, '.')
from backend.app.security.auth import get_password_hash, create_access_token

conn = sqlite3.connect('data/database/scholarsetu_greenfield.db')
c = conn.cursor()
c.execute("SELECT id, email, full_name, password_hash FROM users WHERE email='jeevangowdahm25ci@rnsit.ac.in'")
row = c.fetchone()
print("Found user:", row[0], row[1], row[2])

# Set a known password hash so login works seamlessly
new_hash = get_password_hash("StudentSecure2026!")
c.execute("UPDATE users SET password_hash=? WHERE id=?", (new_hash, row[0]))
conn.commit()

token = create_access_token(data={"sub": str(row[0]), "email": row[1]})
print("Fresh Token:", token)
