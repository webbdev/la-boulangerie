"""Initial tables for the staff dashboard.

Generated from app/models.py with `alembic revision --autogenerate`, then checked by hand.
tests/test_db.py checks that a database migrated to head matches the models exactly.

Revision ID: 0001
Revises:
Create Date: 2026-12-25
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '0001'
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table('chats',
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('kind', sa.String(length=20), nullable=False),
    sa.Column('started_at', sa.DateTime(), nullable=False),
    sa.Column('status', sa.String(length=20), nullable=False),
    sa.Column('topic', sa.String(length=80), nullable=True),
    sa.Column('note', sa.Text(), nullable=True),
    sa.Column('draft', sa.Text(), nullable=True),
    sa.Column('is_sample', sa.Boolean(), nullable=False),
    sa.CheckConstraint("kind IN ('customer', 'staff')", name=op.f('ck_chats_kind_known')),
    sa.CheckConstraint("status IN ('waiting', 'answered')", name=op.f('ck_chats_status_known')),
    sa.PrimaryKeyConstraint('id', name=op.f('pk_chats'))
    )
    op.create_index(op.f('ix_chats_started_at'), 'chats', ['started_at'], unique=False)
    op.create_table('pre_orders',
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('collect_on', sa.Date(), nullable=False),
    sa.Column('collect_from', sa.Time(), nullable=False),
    sa.Column('customer_name', sa.String(length=120), nullable=False),
    sa.Column('contact', sa.String(length=200), nullable=False),
    sa.Column('via', sa.String(length=20), nullable=False),
    sa.Column('confirmed', sa.Boolean(), nullable=False),
    sa.Column('created_at', sa.DateTime(), nullable=False),
    sa.CheckConstraint("via IN ('phone', 'email', 'in_person')", name=op.f('ck_pre_orders_via_known')),
    sa.PrimaryKeyConstraint('id', name=op.f('pk_pre_orders'))
    )
    op.create_index(op.f('ix_pre_orders_collect_on'), 'pre_orders', ['collect_on'], unique=False)
    op.create_table('products',
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('slug', sa.String(length=80), nullable=False),
    sa.Column('name', sa.String(length=120), nullable=False),
    sa.Column('category', sa.String(length=80), nullable=False),
    sa.Column('price_pence', sa.Integer(), nullable=False),
    sa.Column('on_shelf', sa.Boolean(), nullable=False),
    sa.Column('active', sa.Boolean(), nullable=False),
    sa.CheckConstraint('price_pence >= 0', name=op.f('ck_products_price_not_negative')),
    sa.PrimaryKeyConstraint('id', name=op.f('pk_products')),
    sa.UniqueConstraint('slug', name=op.f('uq_products_slug'))
    )
    op.create_table('bake_plans',
    sa.Column('for_date', sa.Date(), nullable=False),
    sa.Column('product_id', sa.Integer(), nullable=False),
    sa.Column('suggested', sa.Integer(), nullable=False),
    sa.Column('planned', sa.Integer(), nullable=False),
    sa.Column('approved_at', sa.DateTime(), nullable=True),
    sa.Column('approved_by', sa.String(length=120), nullable=True),
    sa.CheckConstraint('suggested >= 0 AND planned >= 0', name=op.f('ck_bake_plans_counts_not_negative')),
    sa.ForeignKeyConstraint(['product_id'], ['products.id'], name=op.f('fk_bake_plans_product_id_products')),
    sa.PrimaryKeyConstraint('for_date', 'product_id', name=op.f('pk_bake_plans'))
    )
    op.create_table('chat_messages',
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('chat_id', sa.Integer(), nullable=False),
    sa.Column('role', sa.String(length=20), nullable=False),
    sa.Column('text', sa.Text(), nullable=False),
    sa.Column('created_at', sa.DateTime(), nullable=False),
    sa.CheckConstraint("role IN ('customer', 'margot', 'staff')", name=op.f('ck_chat_messages_role_known')),
    sa.ForeignKeyConstraint(['chat_id'], ['chats.id'], name=op.f('fk_chat_messages_chat_id_chats'), ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('id', name=op.f('pk_chat_messages'))
    )
    op.create_index(op.f('ix_chat_messages_chat_id'), 'chat_messages', ['chat_id'], unique=False)
    op.create_table('daily_stock',
    sa.Column('date', sa.Date(), nullable=False),
    sa.Column('product_id', sa.Integer(), nullable=False),
    sa.Column('baked', sa.Integer(), nullable=False),
    sa.Column('sold', sa.Integer(), nullable=False),
    sa.Column('left_over', sa.Integer(), nullable=False),
    sa.Column('sold_out_at', sa.Time(), nullable=True),
    sa.CheckConstraint('left_over = baked - sold', name=op.f('ck_daily_stock_left_over_adds_up')),
    sa.CheckConstraint('sold >= 0 AND sold <= baked', name=op.f('ck_daily_stock_sold_within_baked')),
    sa.CheckConstraint('sold_out_at IS NULL OR left_over = 0', name=op.f('ck_daily_stock_sold_out_means_none_left')),
    sa.ForeignKeyConstraint(['product_id'], ['products.id'], name=op.f('fk_daily_stock_product_id_products')),
    sa.PrimaryKeyConstraint('date', 'product_id', name=op.f('pk_daily_stock'))
    )
    op.create_index(op.f('ix_daily_stock_product_id'), 'daily_stock', ['product_id'], unique=False)
    op.create_table('forecasts',
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('date', sa.Date(), nullable=False),
    sa.Column('product_id', sa.Integer(), nullable=False),
    sa.Column('model', sa.String(length=20), nullable=False),
    sa.Column('predicted', sa.Integer(), nullable=False),
    sa.Column('low', sa.Integer(), nullable=False),
    sa.Column('high', sa.Integer(), nullable=False),
    sa.Column('created_at', sa.DateTime(), nullable=False),
    sa.CheckConstraint("model IN ('baseline', 'gbm')", name=op.f('ck_forecasts_model_known')),
    sa.CheckConstraint('low <= predicted AND predicted <= high', name=op.f('ck_forecasts_range_holds_prediction')),
    sa.ForeignKeyConstraint(['product_id'], ['products.id'], name=op.f('fk_forecasts_product_id_products')),
    sa.PrimaryKeyConstraint('id', name=op.f('pk_forecasts')),
    sa.UniqueConstraint('date', 'product_id', 'model', name='uq_forecasts_date_product_id_model')
    )
    op.create_index(op.f('ix_forecasts_product_id'), 'forecasts', ['product_id'], unique=False)
    op.create_table('hourly_sales',
    sa.Column('date', sa.Date(), nullable=False),
    sa.Column('hour', sa.SmallInteger(), nullable=False),
    sa.Column('product_id', sa.Integer(), nullable=False),
    sa.Column('quantity', sa.Integer(), nullable=False),
    sa.Column('amount_pence', sa.Integer(), nullable=False),
    sa.CheckConstraint('amount_pence >= 0', name=op.f('ck_hourly_sales_amount_not_negative')),
    sa.CheckConstraint('hour BETWEEN 0 AND 23', name=op.f('ck_hourly_sales_hour_in_day')),
    sa.CheckConstraint('quantity > 0', name=op.f('ck_hourly_sales_quantity_positive')),
    sa.ForeignKeyConstraint(['product_id'], ['products.id'], name=op.f('fk_hourly_sales_product_id_products')),
    sa.PrimaryKeyConstraint('date', 'hour', 'product_id', name=op.f('pk_hourly_sales'))
    )
    op.create_index(op.f('ix_hourly_sales_product_id'), 'hourly_sales', ['product_id'], unique=False)
    op.create_table('pre_order_lines',
    sa.Column('pre_order_id', sa.Integer(), nullable=False),
    sa.Column('product_id', sa.Integer(), nullable=False),
    sa.Column('quantity', sa.Integer(), nullable=False),
    sa.CheckConstraint('quantity > 0', name=op.f('ck_pre_order_lines_quantity_positive')),
    sa.ForeignKeyConstraint(['pre_order_id'], ['pre_orders.id'], name=op.f('fk_pre_order_lines_pre_order_id_pre_orders'), ondelete='CASCADE'),
    sa.ForeignKeyConstraint(['product_id'], ['products.id'], name=op.f('fk_pre_order_lines_product_id_products')),
    sa.PrimaryKeyConstraint('pre_order_id', 'product_id', name=op.f('pk_pre_order_lines'))
    )
    op.create_index(op.f('ix_pre_order_lines_product_id'), 'pre_order_lines', ['product_id'], unique=False)


def downgrade() -> None:
    op.drop_index(op.f('ix_pre_order_lines_product_id'), table_name='pre_order_lines')
    op.drop_table('pre_order_lines')
    op.drop_index(op.f('ix_hourly_sales_product_id'), table_name='hourly_sales')
    op.drop_table('hourly_sales')
    op.drop_index(op.f('ix_forecasts_product_id'), table_name='forecasts')
    op.drop_table('forecasts')
    op.drop_index(op.f('ix_daily_stock_product_id'), table_name='daily_stock')
    op.drop_table('daily_stock')
    op.drop_index(op.f('ix_chat_messages_chat_id'), table_name='chat_messages')
    op.drop_table('chat_messages')
    op.drop_table('bake_plans')
    op.drop_table('products')
    op.drop_index(op.f('ix_pre_orders_collect_on'), table_name='pre_orders')
    op.drop_table('pre_orders')
    op.drop_index(op.f('ix_chats_started_at'), table_name='chats')
    op.drop_table('chats')
