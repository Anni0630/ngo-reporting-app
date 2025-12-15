from flask import Flask, request, jsonify
from flask_cors import CORS
from database import init_db, db
from models import Report, Job
import os
import threading
import pandas as pd
import uuid
import time
import json

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend

# Initialize DB
init_db(app)

# Background processing map (in-memory for simplicity as discussed)
# In production, use Redis/Celery.
# We store "futures" or job threads here if needed, but 'Job' model stores status.
active_jobs = {} 

with app.app_context():
    # Create tables if they don't exist
    try:
        db.create_all()
        print("\n******** DATABASE TABLES CREATED/VERIFIED SUCCESSFULLY ********\n")
    except Exception as e:
        print(f"Error creating tables: {e}")

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({"status": "healthy", "db": str(db.engine.url)}), 200

@app.route('/api/report', methods=['POST'])
def submit_report():
    data = request.get_json()
    
    # Basic validation
    required_fields = ['ngo_id', 'month', 'people_helped', 'events_conducted', 'funds_utilized']
    for field in required_fields:
        if field not in data:
            return jsonify({"error": f"Missing field: {field}"}), 400
            
    # Check for existing report (Idempotency)
    existing = Report.query.filter_by(ngo_id=data['ngo_id'], month=data['month']).first()
    if existing:
        return jsonify({"error": "Report for this NGO and month already exists."}), 409
        
    try:
        new_report = Report(
            ngo_id=data['ngo_id'],
            month=data['month'],
            people_helped=int(data['people_helped']),
            events_conducted=int(data['events_conducted']),
            funds_utilized=float(data['funds_utilized'])
        )
        db.session.add(new_report)
        db.session.commit()
        return jsonify({"message": "Report submitted successfully", "id": new_report.id}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

def process_csv(job_id, filepath, app_instance):
    """
    Background worker to process CSV file.
    """
    with app_instance.app_context():
        job = Job.query.get(job_id)
        if not job:
            return

        try:
            job.status = 'processing'
            db.session.commit()

            # Read CSV
            df = pd.read_csv(filepath)
            total_rows = len(df)
            job.total_rows = total_rows
            db.session.commit()

            processed_count = 0
            errors = []

            for index, row in df.iterrows():
                try:
                    # Validate and Insert
                    ngo_id = str(row['ngo_id'])
                    month = str(row['month'])
                    
                    # Simple validation
                    if not ngo_id or not month:
                        raise ValueError("Missing ngo_id or month")

                    # Idempotency check inside the loop
                    existing = Report.query.filter_by(ngo_id=ngo_id, month=month).first()
                    if existing:
                        # Skip or update? Requirements say "not double-counted". We skip.
                        raise ValueError(f"Report already exists for NGO {ngo_id} in {month}")
                    else:
                        report = Report(
                            ngo_id=ngo_id,
                            month=month,
                            people_helped=int(row.get('people_helped', 0)),
                            events_conducted=int(row.get('events_conducted', 0)),
                            funds_utilized=float(row.get('funds_utilized', 0.0))
                        )
                        db.session.add(report)
                    
                    processed_count += 1
                    
                    # Update progress every 10 rows or so to reduce DB writes
                    if processed_count % 10 == 0:
                        job.progress = processed_count
                        db.session.commit()

                except Exception as row_error:
                    errors.append(f"Row {index + 1}: {str(row_error)}")
            
            # Final commit for reports
            db.session.commit()

            job.status = 'completed'
            job.progress = processed_count
            if errors:
                job.errors = json.dumps(errors[:20]) # Store as JSON array
            db.session.commit()

        except Exception as e:
            db.session.rollback()
            job.status = 'failed'
            job.errors = str(e)
            db.session.commit()
        finally:
            # Cleanup file
            if os.path.exists(filepath):
                os.remove(filepath)

@app.route('/api/reports/upload', methods=['POST'])
def upload_csv():
    if 'file' not in request.files:
        return jsonify({"error": "No file part"}), 400
    
    file = request.files['file']
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400

    if file:
        job_id = str(uuid.uuid4())
        filepath = os.path.join('/tmp' if os.name != 'nt' else '.', f"{job_id}.csv")
        file.save(filepath)

        # Create Job record
        new_job = Job(id=job_id, status='pending', total_rows=0)
        db.session.add(new_job)
        db.session.commit()

        # Start background thread
        # Pass app (via current_app._get_current_object()) or app itself if global
        # We need the real app object for context
        thread = threading.Thread(target=process_csv, args=(job_id, filepath, app))
        thread.start()

        return jsonify({"message": "File uploaded, processing started", "job_id": job_id}), 202

@app.route('/api/job-status/<job_id>', methods=['GET'])
def get_job_status(job_id):
    job = Job.query.get(job_id)
    if not job:
        return jsonify({"error": "Job not found"}), 404
    return jsonify(job.to_dict())

@app.route('/api/dashboard', methods=['GET'])
def get_dashboard_stats():
    month = request.args.get('month')
    
    query = db.session.query(Report)
    if month:
        query = query.filter_by(month=month)
    
    reports = query.all()
    
    total_ngos = len(set([total.ngo_id for total in reports])) # Unique NGOs
    total_people = sum([r.people_helped for r in reports])
    total_events = sum([r.events_conducted for r in reports])
    total_funds = sum([r.funds_utilized for r in reports])
    
    return jsonify({
        "month": month or "All",
        "total_ngos": total_ngos,
        "total_people_helped": total_people,
        "total_events_conducted": total_events,
        "total_funds_utilized": total_funds
    })

@app.route('/api/reports/export', methods=['GET'])
def export_reports():
    month = request.args.get('month')
    
    query = db.session.query(Report)
    if month:
        query = query.filter_by(month=month)
    
    reports = query.all()
    
    # Convert to list of dicts
    data = [r.to_dict() for r in reports]
    
    if not data:
        return "No data found", 404
        
    df = pd.DataFrame(data)
    
    # Create CSV in memory
    csv_data = df.to_csv(index=False)
    
    from flask import Response
    return Response(
        csv_data,
        mimetype="text/csv",
        headers={"Content-disposition": f"attachment; filename=reports_{month or 'all'}.csv"}
    )

if __name__ == '__main__':
    app.run(debug=True, port=5000)

