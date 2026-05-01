"""Initial schema - HCPs and Interactions tables

Revision ID: 001_initial
"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

def upgrade():
    op.create_table(
        'hcps',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('name', sa.String(200), nullable=False),
        sa.Column('specialty', sa.String(100)),
        sa.Column('institution', sa.String(200)),
        sa.Column('email', sa.String(150)),
        sa.Column('phone', sa.String(30)),
        sa.Column('territory', sa.String(100)),
        sa.Column('npi', sa.String(20), unique=True),
        sa.Column('prescriber_tier', sa.String(10)),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()')),
        sa.PrimaryKeyConstraint('id'),
    )

    op.create_table(
        'interactions',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('hcp_id', sa.Integer(), nullable=False),
        sa.Column('rep_id', sa.Integer(), default=1),
        sa.Column('interaction_type', sa.String(20), nullable=False),
        sa.Column('interaction_date', sa.DateTime(timezone=True), nullable=False),
        sa.Column('location', sa.String(200)),
        sa.Column('products_discussed', postgresql.JSON()),
        sa.Column('topics_covered', postgresql.JSON()),
        sa.Column('samples_provided', postgresql.JSON()),
        sa.Column('outcome', sa.String(30)),
        sa.Column('next_steps', sa.Text()),
        sa.Column('notes', sa.Text()),
        sa.Column('ai_summary', sa.Text()),
        sa.Column('sentiment_score', sa.Integer()),
        sa.Column('follow_up_date', sa.DateTime(timezone=True)),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()')),
        sa.Column('updated_at', sa.DateTime(timezone=True)),
        sa.ForeignKeyConstraint(['hcp_id'], ['hcps.id']),
        sa.PrimaryKeyConstraint('id'),
    )

    # Seed sample HCPs
    op.execute("""
    INSERT INTO hcps (name, specialty, institution, territory, npi, prescriber_tier, email, phone) VALUES
    ('Priya Sharma', 'Cardiology', 'AIIMS New Delhi', 'North Delhi', '1234567890', 'A', 'p.sharma@aiims.edu', '+91-11-2658-8500'),
    ('Rajesh Kumar', 'Neurology', 'Apollo Hospital', 'Gurgaon', '0987654321', 'A', 'r.kumar@apollo.com', '+91-124-4285000'),
    ('Anita Patel', 'Oncology', 'Tata Memorial Centre', 'Mumbai Central', '1122334455', 'B', 'a.patel@tmc.gov.in', '+91-22-2417-7000'),
    ('Suresh Mehta', 'Endocrinology', 'KEM Hospital', 'South Mumbai', '5544332211', 'B', 's.mehta@kem.edu', '+91-22-2410-7000'),
    ('Kavitha Nair', 'Internal Medicine', 'Manipal Hospital', 'Bangalore', '9988776655', 'A', 'k.nair@manipal.com', '+91-80-2502-4444')
    """)

def downgrade():
    op.drop_table('interactions')
    op.drop_table('hcps')
