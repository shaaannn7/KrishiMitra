"""initial schema

Revision ID: 001_initial_schema
Revises: None
Create Date: 2026-06-21 20:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = '001_initial_schema'
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. Register and create Enums
    language_enum = postgresql.ENUM('en', 'hi', 'mr', 'ta', 'te', 'kn', 'bn', 'pa', 'gu', 'ml', name='languageenum', create_type=False)
    soil_type_enum = postgresql.ENUM('black', 'red', 'alluvial', 'sandy', 'loamy', 'clay', 'laterite', name='soiltypeenum', create_type=False)
    irrigation_method_enum = postgresql.ENUM('drip', 'sprinkler', 'flood', 'rainfed', 'canal', 'borewell', name='irrigationmethodenum', create_type=False)
    season_enum = postgresql.ENUM('kharif', 'rabi', 'zaid', 'perennial', name='seasonenum', create_type=False)
    calendar_event_type_enum = postgresql.ENUM('sowing', 'fertilizer', 'irrigation', 'harvest', 'spraying', 'weeding', 'other', name='calendareventtypeenum', create_type=False)
    scheme_category_enum = postgresql.ENUM('subsidy', 'insurance', 'loan', 'training', 'equipment', 'market_access', 'other', name='schemecategoryenum', create_type=False)
    product_category_enum = postgresql.ENUM('seeds', 'fertilizer', 'pesticide', 'equipment', 'produce', 'tools', 'other', name='productcategoryenum', create_type=False)
    order_status_enum = postgresql.ENUM('pending', 'confirmed', 'shipped', 'delivered', 'cancelled', 'refunded', name='orderstatusenum', create_type=False)
    activity_type_enum = postgresql.ENUM('sowing', 'irrigation', 'fertilizer', 'pesticide', 'harvest', 'sale', 'maintenance', 'purchase', 'other', name='activitytypeenum', create_type=False)
    expense_category_enum = postgresql.ENUM('seeds', 'fertilizer', 'pesticide', 'labor', 'equipment', 'irrigation', 'transport', 'other', name='expensecategoryenum', create_type=False)
    document_type_enum = postgresql.ENUM('land_record', 'kisan_credit_card', 'aadhaar', 'pan', 'insurance_policy', 'soil_health_card', 'bank_passbook', 'other', name='documenttypeenum', create_type=False)
    notification_type_enum = postgresql.ENUM('weather_alert', 'price_alert', 'scheme_update', 'crop_reminder', 'community', 'marketplace', 'system', name='notificationtypeenum', create_type=False)

    language_enum.create(op.get_bind(), checkfirst=True)
    soil_type_enum.create(op.get_bind(), checkfirst=True)
    irrigation_method_enum.create(op.get_bind(), checkfirst=True)
    season_enum.create(op.get_bind(), checkfirst=True)
    calendar_event_type_enum.create(op.get_bind(), checkfirst=True)
    scheme_category_enum.create(op.get_bind(), checkfirst=True)
    product_category_enum.create(op.get_bind(), checkfirst=True)
    order_status_enum.create(op.get_bind(), checkfirst=True)
    activity_type_enum.create(op.get_bind(), checkfirst=True)
    expense_category_enum.create(op.get_bind(), checkfirst=True)
    document_type_enum.create(op.get_bind(), checkfirst=True)
    notification_type_enum.create(op.get_bind(), checkfirst=True)

    # 2. Create Users Table
    op.create_table(
        'users',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('phone', sa.String(length=15), nullable=False),
        sa.Column('email', sa.String(length=255), nullable=True),
        sa.Column('name', sa.String(length=100), nullable=True),
        sa.Column('village', sa.String(length=100), nullable=True),
        sa.Column('district', sa.String(length=100), nullable=True),
        sa.Column('state', sa.String(length=100), nullable=True),
        sa.Column('pincode', sa.String(length=10), nullable=True),
        sa.Column('farm_size_acres', sa.Float(), nullable=True),
        sa.Column('soil_type', soil_type_enum, nullable=True),
        sa.Column('irrigation_method', irrigation_method_enum, nullable=True),
        sa.Column('crops_grown', sa.JSON(), nullable=True),
        sa.Column('language', language_enum, nullable=False, server_default='hi'),
        sa.Column('is_verified', sa.Boolean(), nullable=False, server_default='false'),
        sa.Column('is_active', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('is_admin', sa.Boolean(), nullable=False, server_default='false'),
        sa.Column('profile_picture_url', sa.String(length=500), nullable=True),
        sa.Column('bio', sa.Text(), nullable=True),
        sa.Column('otp_code', sa.String(length=10), nullable=True),
        sa.Column('otp_expires_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('otp_attempts', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('last_login', sa.DateTime(timezone=True), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('email'),
        sa.UniqueConstraint('phone')
    )
    op.create_index('ix_users_phone', 'users', ['phone'], unique=True)
    op.create_index('idx_users_created_at', 'users', ['created_at'], unique=False)
    op.create_index('idx_users_state_district', 'users', ['state', 'district'], unique=False)

    # 3. Create Crops Table
    op.create_table(
        'crops',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('name', sa.String(length=100), nullable=False),
        sa.Column('hindi_name', sa.String(length=100), nullable=True),
        sa.Column('local_names', sa.JSON(), nullable=True),
        sa.Column('season', season_enum, nullable=False),
        sa.Column('soil_types', sa.JSON(), nullable=True),
        sa.Column('min_rainfall_mm', sa.Float(), nullable=True),
        sa.Column('max_rainfall_mm', sa.Float(), nullable=True),
        sa.Column('min_temp_celsius', sa.Float(), nullable=True),
        sa.Column('max_temp_celsius', sa.Float(), nullable=True),
        sa.Column('growing_period_days', sa.Integer(), nullable=True),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('image_url', sa.String(length=500), nullable=True),
        sa.Column('avg_yield_quintals_per_acre', sa.Float(), nullable=True),
        sa.Column('avg_market_price_per_quintal', sa.Float(), nullable=True),
        sa.Column('avg_input_cost_per_acre', sa.Float(), nullable=True),
        sa.Column('is_active', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('name')
    )
    op.create_index('ix_crops_name', 'crops', ['name'], unique=True)

    # 4. Create Crop Recommendations Table
    op.create_table(
        'crop_recommendations',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('user_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('soil_type', sa.String(length=50), nullable=False),
        sa.Column('region', sa.String(length=100), nullable=True),
        sa.Column('state', sa.String(length=100), nullable=True),
        sa.Column('season', sa.String(length=50), nullable=False),
        sa.Column('water_availability_mm_per_day', sa.Float(), nullable=True),
        sa.Column('farm_size_acres', sa.Float(), nullable=True),
        sa.Column('recommended_crops', sa.JSON(), nullable=False),
        sa.Column('ai_reasoning', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 5. Create Crop Calendar Events Table
    op.create_table(
        'crop_calendar_events',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('user_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('crop_name', sa.String(length=100), nullable=False),
        sa.Column('event_type', calendar_event_type_enum, nullable=False),
        sa.Column('scheduled_date', sa.Date(), nullable=False),
        sa.Column('notes', sa.Text(), nullable=True),
        sa.Column('is_completed', sa.Boolean(), nullable=False, server_default='false'),
        sa.Column('sms_reminder', sa.Boolean(), nullable=False, server_default='false'),
        sa.Column('reminder_sent', sa.Boolean(), nullable=False, server_default='false'),
        sa.Column('field_area_acres', sa.Float(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 6. Create Crop Disease Detections Table
    op.create_table(
        'crop_disease_detections',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('user_id', postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column('image_url', sa.String(length=500), nullable=False),
        sa.Column('crop_name', sa.String(length=100), nullable=True),
        sa.Column('disease_name', sa.String(length=200), nullable=True),
        sa.Column('confidence_score', sa.Float(), nullable=True),
        sa.Column('severity', sa.String(length=20), nullable=True),
        sa.Column('treatment', sa.Text(), nullable=True),
        sa.Column('prevention', sa.Text(), nullable=True),
        sa.Column('ai_response', sa.JSON(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='SET NULL'),
        sa.PrimaryKeyConstraint('id')
    )

    # 7. Create Mandi Prices Table
    op.create_table(
        'mandi_prices',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('crop_name', sa.String(length=100), nullable=False),
        sa.Column('mandi_name', sa.String(length=200), nullable=False),
        sa.Column('district', sa.String(length=100), nullable=False),
        sa.Column('state', sa.String(length=100), nullable=False),
        sa.Column('min_price', sa.Float(), nullable=False),
        sa.Column('max_price', sa.Float(), nullable=False),
        sa.Column('modal_price', sa.Float(), nullable=False),
        sa.Column('date', sa.Date(), nullable=False),
        sa.Column('unit', sa.String(length=20), nullable=False, server_default='Quintal'),
        sa.Column('latitude', sa.Float(), nullable=True),
        sa.Column('longitude', sa.Float(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_mandi_prices_crop_name', 'mandi_prices', ['crop_name'], unique=False)
    op.create_index('ix_mandi_prices_state', 'mandi_prices', ['state'], unique=False)
    op.create_index('ix_mandi_prices_date', 'mandi_prices', ['date'], unique=False)
    op.create_index('idx_mandi_crop_state_date', 'mandi_prices', ['crop_name', 'state', 'date'], unique=False)
    op.create_index('idx_mandi_state_date', 'mandi_prices', ['state', 'date'], unique=False)

    # 8. Create Farm Diary Entries Table
    op.create_table(
        'farm_diary_entries',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('user_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('date', sa.Date(), nullable=False),
        sa.Column('activity_type', activity_type_enum, nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('expense_amount', sa.Float(), nullable=True),
        sa.Column('expense_category', expense_category_enum, nullable=True),
        sa.Column('income_amount', sa.Float(), nullable=True),
        sa.Column('crop_name', sa.String(length=100), nullable=True),
        sa.Column('field_area_acres', sa.Float(), nullable=True),
        sa.Column('quantity', sa.Float(), nullable=True),
        sa.Column('quantity_unit', sa.String(length=20), nullable=True),
        sa.Column('weather_condition', sa.String(length=100), nullable=True),
        sa.Column('notes', sa.Text(), nullable=True),
        sa.Column('images', sa.JSON(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_farm_diary_entries_user_id', 'farm_diary_entries', ['user_id'], unique=False)
    op.create_index('ix_farm_diary_entries_date', 'farm_diary_entries', ['date'], unique=False)

    # 9. Create Government Schemes Table
    op.create_table(
        'government_schemes',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('name', sa.String(length=300), nullable=False),
        sa.Column('hindi_name', sa.String(length=300), nullable=True),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('benefits', sa.Text(), nullable=False),
        sa.Column('application_process', sa.Text(), nullable=True),
        sa.Column('eligibility_criteria', sa.JSON(), nullable=False),
        sa.Column('required_documents', sa.JSON(), nullable=True),
        sa.Column('official_url', sa.String(length=500), nullable=True),
        sa.Column('ministry', sa.String(length=200), nullable=True),
        sa.Column('state', sa.String(length=100), nullable=True),
        sa.Column('category', scheme_category_enum, nullable=False),
        sa.Column('benefit_amount', sa.String(length=200), nullable=True),
        sa.Column('deadline', sa.DateTime(timezone=True), nullable=True),
        sa.Column('is_active', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_government_schemes_name', 'government_schemes', ['name'], unique=False)

    # 10. Create User Scheme Applications Table
    op.create_table(
        'user_scheme_applications',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('user_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('scheme_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('status', sa.String(length=50), nullable=False, server_default='interested'),
        sa.Column('notes', sa.Text(), nullable=True),
        sa.Column('applied_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['scheme_id'], ['government_schemes.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 11. Create Community Tags Table
    op.create_table(
        'community_tags',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('name', sa.String(length=50), nullable=False),
        sa.Column('slug', sa.String(length=50), nullable=False),
        sa.Column('count', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('name'),
        sa.UniqueConstraint('slug')
    )
    op.create_index('ix_community_tags_name', 'community_tags', ['name'], unique=True)

    # 12. Create Community Questions Table
    op.create_table(
        'community_questions',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('user_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('title', sa.String(length=500), nullable=False),
        sa.Column('body', sa.Text(), nullable=False),
        sa.Column('language', sa.String(length=10), nullable=False, server_default='hi'),
        sa.Column('crop_context', sa.String(length=100), nullable=True),
        sa.Column('state_context', sa.String(length=100), nullable=True),
        sa.Column('images', sa.JSON(), nullable=True),
        sa.Column('views', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('upvotes', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('answers_count', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('is_answered', sa.Boolean(), nullable=False, server_default='false'),
        sa.Column('is_pinned', sa.Boolean(), nullable=False, server_default='false'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_community_questions_user_id', 'community_questions', ['user_id'], unique=False)

    # 13. Create Community Answers Table
    op.create_table(
        'community_answers',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('question_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('user_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('body', sa.Text(), nullable=False),
        sa.Column('upvotes', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('is_accepted', sa.Boolean(), nullable=False, server_default='false'),
        sa.Column('is_expert_answer', sa.Boolean(), nullable=False, server_default='false'),
        sa.Column('images', sa.JSON(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['question_id'], ['community_questions.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_community_answers_question_id', 'community_answers', ['question_id'], unique=False)

    # 14. Create Question-Tag Junction Table
    op.create_table(
        'question_tags',
        sa.Column('question_id', postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column('tag_id', postgresql.UUID(as_uuid=True), nullable=True),
        sa.ForeignKeyConstraint(['question_id'], ['community_questions.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['tag_id'], ['community_tags.id'], ondelete='CASCADE')
    )

    # 15. Create Marketplace Products Table
    op.create_table(
        'marketplace_products',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('seller_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('name', sa.String(length=300), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('category', product_category_enum, nullable=False),
        sa.Column('price', sa.Float(), nullable=False),
        sa.Column('unit', sa.String(length=50), nullable=False),
        sa.Column('quantity_available', sa.Float(), nullable=False),
        sa.Column('images', sa.JSON(), nullable=True),
        sa.Column('state', sa.String(length=100), nullable=True),
        sa.Column('district', sa.String(length=100), nullable=True),
        sa.Column('is_active', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('is_organic', sa.Boolean(), nullable=False, server_default='false'),
        sa.Column('brand', sa.String(length=100), nullable=True),
        sa.Column('rating_avg', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('rating_count', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['seller_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_marketplace_products_name', 'marketplace_products', ['name'], unique=False)
    op.create_index('ix_marketplace_products_category', 'marketplace_products', ['category'], unique=False)

    # 16. Create Marketplace Orders Table
    op.create_table(
        'marketplace_orders',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('buyer_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('seller_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('product_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('quantity', sa.Float(), nullable=False),
        sa.Column('unit_price', sa.Float(), nullable=False),
        sa.Column('total_amount', sa.Float(), nullable=False),
        sa.Column('status', order_status_enum, nullable=False, server_default='pending'),
        sa.Column('delivery_address', sa.JSON(), nullable=True),
        sa.Column('payment_id', sa.String(length=200), nullable=True),
        sa.Column('notes', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['buyer_id'], ['users.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['seller_id'], ['users.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['product_id'], ['marketplace_products.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 17. Create Cart Items Table
    op.create_table(
        'cart_items',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('user_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('product_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('quantity', sa.Float(), nullable=False, server_default='1.0'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['product_id'], ['marketplace_products.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 18. Create Documents Table
    op.create_table(
        'documents',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('user_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('document_type', document_type_enum, nullable=False),
        sa.Column('file_url', sa.String(length=500), nullable=False),
        sa.Column('file_name', sa.String(length=300), nullable=False),
        sa.Column('file_size_bytes', sa.Integer(), nullable=True),
        sa.Column('mime_type', sa.String(length=100), nullable=True),
        sa.Column('notes', sa.Text(), nullable=True),
        sa.Column('is_encrypted', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('uploaded_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_documents_user_id', 'documents', ['user_id'], unique=False)

    # 19. Create Notifications Table
    op.create_table(
        'notifications',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('user_id', postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column('title', sa.String(length=300), nullable=False),
        sa.Column('body', sa.Text(), nullable=False),
        sa.Column('notification_type', notification_type_enum, nullable=False),
        sa.Column('is_read', sa.Boolean(), nullable=False, server_default='false'),
        sa.Column('data', sa.JSON(), nullable=True),
        sa.Column('icon', sa.String(length=50), nullable=True),
        sa.Column('action_url', sa.String(length=500), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_notifications_user_id', 'notifications', ['user_id'], unique=False)
    op.create_index('ix_notifications_notification_type', 'notifications', ['notification_type'], unique=False)

    # 20. Create Chat Messages Table
    op.create_table(
        'chat_messages',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('user_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('session_id', sa.String(length=100), nullable=False),
        sa.Column('role', sa.String(length=20), nullable=False),
        sa.Column('content', sa.Text(), nullable=False),
        sa.Column('language', sa.String(length=10), nullable=False, server_default='hi'),
        sa.Column('tokens_used', sa.Integer(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_chat_messages_user_id', 'chat_messages', ['user_id'], unique=False)
    op.create_index('ix_chat_messages_session_id', 'chat_messages', ['session_id'], unique=False)


def downgrade() -> None:
    # Drop tables in reverse dependency order
    op.drop_index('ix_chat_messages_session_id', table_name='chat_messages')
    op.drop_index('ix_chat_messages_user_id', table_name='chat_messages')
    op.drop_table('chat_messages')

    op.drop_index('ix_notifications_notification_type', table_name='notifications')
    op.drop_index('ix_notifications_user_id', table_name='notifications')
    op.drop_table('notifications')

    op.drop_index('ix_documents_user_id', table_name='documents')
    op.drop_table('documents')

    op.drop_table('cart_items')
    op.drop_table('marketplace_orders')

    op.drop_index('ix_marketplace_products_category', table_name='marketplace_products')
    op.drop_index('ix_marketplace_products_name', table_name='marketplace_products')
    op.drop_table('marketplace_products')

    op.drop_table('question_tags')

    op.drop_index('ix_community_answers_question_id', table_name='community_answers')
    op.drop_table('community_answers')

    op.drop_index('ix_community_questions_user_id', table_name='community_questions')
    op.drop_table('community_questions')

    op.drop_index('ix_community_tags_name', table_name='community_tags')
    op.drop_table('community_tags')

    op.drop_table('user_scheme_applications')

    op.drop_index('ix_government_schemes_name', table_name='government_schemes')
    op.drop_table('government_schemes')

    op.drop_index('ix_farm_diary_entries_date', table_name='farm_diary_entries')
    op.drop_index('ix_farm_diary_entries_user_id', table_name='farm_diary_entries')
    op.drop_table('farm_diary_entries')

    op.drop_index('idx_mandi_state_date', table_name='mandi_prices')
    op.drop_index('idx_mandi_crop_state_date', table_name='mandi_prices')
    op.drop_index('ix_mandi_prices_date', table_name='mandi_prices')
    op.drop_index('ix_mandi_prices_state', table_name='mandi_prices')
    op.drop_index('ix_mandi_prices_crop_name', table_name='mandi_prices')
    op.drop_table('mandi_prices')

    op.drop_table('crop_disease_detections')
    op.drop_table('crop_calendar_events')
    op.drop_table('crop_recommendations')

    op.drop_index('ix_crops_name', table_name='crops')
    op.drop_table('crops')

    op.drop_index('idx_users_state_district', table_name='users')
    op.drop_index('idx_users_created_at', table_name='users')
    op.drop_index('ix_users_phone', table_name='users')
    op.drop_table('users')

    # Drop Enums
    language_enum = postgresql.ENUM('en', 'hi', 'mr', 'ta', 'te', 'kn', 'bn', 'pa', 'gu', 'ml', name='languageenum')
    soil_type_enum = postgresql.ENUM('black', 'red', 'alluvial', 'sandy', 'loamy', 'clay', 'laterite', name='soiltypeenum')
    irrigation_method_enum = postgresql.ENUM('drip', 'sprinkler', 'flood', 'rainfed', 'canal', 'borewell', name='irrigationmethodenum')
    season_enum = postgresql.ENUM('kharif', 'rabi', 'zaid', 'perennial', name='seasonenum')
    calendar_event_type_enum = postgresql.ENUM('sowing', 'fertilizer', 'irrigation', 'harvest', 'spraying', 'weeding', 'other', name='calendareventtypeenum')
    scheme_category_enum = postgresql.ENUM('subsidy', 'insurance', 'loan', 'training', 'equipment', 'market_access', 'other', name='schemecategoryenum')
    product_category_enum = postgresql.ENUM('seeds', 'fertilizer', 'pesticide', 'equipment', 'produce', 'tools', 'other', name='productcategoryenum')
    order_status_enum = postgresql.ENUM('pending', 'confirmed', 'shipped', 'delivered', 'cancelled', 'refunded', name='orderstatusenum')
    activity_type_enum = postgresql.ENUM('sowing', 'irrigation', 'fertilizer', 'pesticide', 'harvest', 'sale', 'maintenance', 'purchase', 'other', name='activitytypeenum')
    expense_category_enum = postgresql.ENUM('seeds', 'fertilizer', 'pesticide', 'labor', 'equipment', 'irrigation', 'transport', 'other', name='expensecategoryenum')
    document_type_enum = postgresql.ENUM('land_record', 'kisan_credit_card', 'aadhaar', 'pan', 'insurance_policy', 'soil_health_card', 'bank_passbook', 'other', name='documenttypeenum')
    notification_type_enum = postgresql.ENUM('weather_alert', 'price_alert', 'scheme_update', 'crop_reminder', 'community', 'marketplace', 'system', name='notificationtypeenum')

    language_enum.drop(op.get_bind(), checkfirst=True)
    soil_type_enum.drop(op.get_bind(), checkfirst=True)
    irrigation_method_enum.drop(op.get_bind(), checkfirst=True)
    season_enum.drop(op.get_bind(), checkfirst=True)
    calendar_event_type_enum.drop(op.get_bind(), checkfirst=True)
    scheme_category_enum.drop(op.get_bind(), checkfirst=True)
    product_category_enum.drop(op.get_bind(), checkfirst=True)
    order_status_enum.drop(op.get_bind(), checkfirst=True)
    activity_type_enum.drop(op.get_bind(), checkfirst=True)
    expense_category_enum.drop(op.get_bind(), checkfirst=True)
    document_type_enum.drop(op.get_bind(), checkfirst=True)
    notification_type_enum.drop(op.get_bind(), checkfirst=True)
