from datetime import datetime
from database import db
from sqlalchemy import UniqueConstraint

class Report(db.Model):
    __tablename__ = 'reports'

    id = db.Column(db.Integer, primary_key=True)
    ngo_id = db.Column(db.String(50), nullable=False)
    month = db.Column(db.String(7), nullable=False)  # Format: YYYY-MM
    people_helped = db.Column(db.Integer, default=0)
    events_conducted = db.Column(db.Integer, default=0)
    funds_utilized = db.Column(db.Float, default=0.0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Ensure idempotency: One report per NGO per month
    __table_args__ = (
        UniqueConstraint('ngo_id', 'month', name='uix_ngo_month'),
    )

    def to_dict(self):
        return {
            'id': self.id,
            'ngo_id': self.ngo_id,
            'month': self.month,
            'people_helped': self.people_helped,
            'events_conducted': self.events_conducted,
            'funds_utilized': self.funds_utilized,
            'created_at': self.created_at.isoformat()
        }

class Job(db.Model):
    __tablename__ = 'jobs'

    id = db.Column(db.String(36), primary_key=True)  # UUID
    status = db.Column(db.String(20), default='pending')  # pending, processing, completed, failed
    progress = db.Column(db.Integer, default=0)
    total_rows = db.Column(db.Integer, default=0)
    errors = db.Column(db.Text, nullable=True)  # JSON string or text summary of errors
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'status': self.status,
            'progress': self.progress,
            'total_rows': self.total_rows,
            'errors': self.errors,
            'created_at': self.created_at.isoformat()
        }
