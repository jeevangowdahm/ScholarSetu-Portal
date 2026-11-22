import sqlite3
import json
import os

def export_schemes_sql():
    db_path = r"C:\scholarship\data\database\scholarsetu_greenfield.db"
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM scholarships")
    rows = cursor.fetchall()

    statements = []
    for r in rows:
        name_esc = r["name"].replace("'", "''")
        desc_esc = r["description"].replace("'", "''")
        ministry_esc = (r["ministry"] or "").replace("'", "''")
        source_esc = (r["source_name"] or "").replace("'", "''")
        states_esc = (r["states_json"] or "[]").replace("'", "''")
        cats_esc = (r["categories_json"] or "[]").replace("'", "''")
        levels_esc = (r["levels_json"] or "[]").replace("'", "''")
        streams_esc = (r["streams_json"] or "[]").replace("'", "''")
        conds_esc = (r["special_conditions_json"] or "[]").replace("'", "''")
        docs_esc = (r["documents_required_json"] or "[]").replace("'", "''")
        steps_esc = (r["application_steps_json"] or "[]").replace("'", "''")
        clause_esc = (r["guideline_clause_locator"] or "").replace("'", "''")

        sql = f"""INSERT INTO scholarships (
            code, name, category, ministry, level, state, gender, min_marks, max_income,
            benefit_amount, benefit_value_num, description, official_url, source_name, deadline,
            is_dbt, states_json, categories_json, levels_json, streams_json, special_conditions_json,
            documents_required_json, application_steps_json, verified_on, verification_status,
            academic_cycle, primary_source_doc_url, guideline_clause_locator, last_source_review
        ) VALUES (
            '{r["code"]}', '{name_esc}', '{r["category"]}', '{ministry_esc}', '{r["level"]}',
            '{r["state"]}', '{r["gender"]}', {r["min_marks"]}, {r["max_income"]},
            '{r["benefit_amount"]}', {r["benefit_value_num"]}, '{desc_esc}', '{r["official_url"]}',
            '{source_esc}', '{r["deadline"]}', {str(bool(r["is_dbt"])).lower()},
            '{states_esc}', '{cats_esc}', '{levels_esc}', '{streams_esc}', '{conds_esc}',
            '{docs_esc}', '{steps_esc}', '{r["verified_on"]}', '{r["verification_status"]}',
            '{r["academic_cycle"]}', '{r["primary_source_doc_url"]}', '{clause_esc}',
            '{r["last_source_review"]}'
        ) ON CONFLICT (code) DO NOTHING;"""
        statements.append(sql)

    out_file = r"C:\scholarship\scripts\supabase_seed.sql"
    with open(out_file, "w", encoding="utf-8") as f:
        f.write("\n".join(statements))
    print(f"Generated {len(statements)} seed statements in {out_file}")

if __name__ == "__main__":
    export_schemes_sql()
