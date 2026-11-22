import sqlite3
import os

db_path = "data/database/scholarsetu_greenfield.db"
if os.path.exists(db_path):
    conn = sqlite3.connect(db_path)
    cur = conn.cursor()
    cur.execute("PRAGMA foreign_keys = OFF;")
    
    # 1. Create new table with scheme_id nullable
    cur.execute("""
    CREATE TABLE scholarship_applications_temp (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        scheme_id INTEGER,
        reference_no VARCHAR(100),
        status VARCHAR(50) NOT NULL,
        deadline VARCHAR(100),
        submission_date VARCHAR(100),
        notes TEXT,
        created_at DATETIME NOT NULL,
        updated_at DATETIME NOT NULL,
        custom_scholarship_name VARCHAR(255),
        custom_provider VARCHAR(255),
        custom_official_url VARCHAR(500),
        custom_amount VARCHAR(100),
        is_manual BOOLEAN DEFAULT 0,
        academic_year VARCHAR(50) DEFAULT 'AY 2025-26',
        disbursed_amount FLOAT DEFAULT 0.0,
        approved_amount FLOAT DEFAULT 0.0,
        timeline_json TEXT DEFAULT '[]',
        checklist_json TEXT DEFAULT '[]',
        tasks_json TEXT DEFAULT '[]',
        reminders_json TEXT DEFAULT '[]',
        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY(scheme_id) REFERENCES scholarships(id) ON DELETE CASCADE
    );
    """)

    # 2. Copy data
    cur.execute("""
    INSERT INTO scholarship_applications_temp (
        id, user_id, scheme_id, reference_no, status, deadline, submission_date, notes,
        created_at, updated_at, custom_scholarship_name, custom_provider, custom_official_url,
        custom_amount, is_manual, academic_year, disbursed_amount, approved_amount,
        timeline_json, checklist_json, tasks_json, reminders_json
    )
    SELECT
        id, user_id, CASE WHEN scheme_id = 0 THEN NULL ELSE scheme_id END, reference_no, status, deadline, submission_date, notes,
        created_at, updated_at, custom_scholarship_name, custom_provider, custom_official_url,
        custom_amount, is_manual, academic_year, disbursed_amount, approved_amount,
        timeline_json, checklist_json, tasks_json, reminders_json
    FROM scholarship_applications;
    """)

    # 3. Drop old and rename
    cur.execute("DROP TABLE scholarship_applications;")
    cur.execute("ALTER TABLE scholarship_applications_temp RENAME TO scholarship_applications;")
    cur.execute("CREATE INDEX IF NOT EXISTS ix_scholarship_applications_user_id ON scholarship_applications (user_id);")
    cur.execute("CREATE INDEX IF NOT EXISTS ix_scholarship_applications_scheme_id ON scholarship_applications (scheme_id);")
    cur.execute("CREATE INDEX IF NOT EXISTS ix_scholarship_applications_id ON scholarship_applications (id);")

    conn.commit()
    cur.execute("PRAGMA foreign_keys = ON;")
    conn.close()
    print("Migration v5 completed: scholarship_applications.scheme_id is now nullable!")
