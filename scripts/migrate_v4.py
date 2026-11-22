import sqlite3
import sys

def run_migration():
    db_path = "data/database/scholarsetu_greenfield.db"
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()

    columns_to_add = [
        ("custom_scholarship_name", "VARCHAR(255)"),
        ("custom_provider", "VARCHAR(255)"),
        ("custom_official_url", "VARCHAR(500)"),
        ("custom_amount", "VARCHAR(100)"),
        ("is_manual", "BOOLEAN DEFAULT 0"),
        ("academic_year", "VARCHAR(50) DEFAULT 'AY 2025-26'"),
        ("disbursed_amount", "FLOAT DEFAULT 0.0"),
        ("approved_amount", "FLOAT DEFAULT 0.0"),
        ("timeline_json", "TEXT DEFAULT '[]'"),
        ("checklist_json", "TEXT DEFAULT '[]'"),
        ("tasks_json", "TEXT DEFAULT '[]'"),
        ("reminders_json", "TEXT DEFAULT '[]'")
    ]

    cursor.execute("PRAGMA table_info(scholarship_applications)")
    existing_cols = [c[1] for c in cursor.fetchall()]

    for col_name, col_type in columns_to_add:
        if col_name not in existing_cols:
            print(f"Adding column {col_name} ({col_type}) to scholarship_applications...")
            cursor.execute(f"ALTER TABLE scholarship_applications ADD COLUMN {col_name} {col_type}")

    # Create scholarship_reports table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS scholarship_reports (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        scheme_id INTEGER,
        report_type VARCHAR(50) NOT NULL,
        details TEXT NOT NULL,
        status VARCHAR(50) DEFAULT 'pending',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
    """)
    print("Created scholarship_reports table if not exists.")

    conn.commit()
    conn.close()
    print("Migration v4 completed successfully!")

if __name__ == "__main__":
    run_migration()
