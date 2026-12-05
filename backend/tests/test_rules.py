"""Tests for shipping and stock rules."""
import pytest
import sys
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent.parent.parent))

from backend.app.rules import calculate_shipping, validate_stock


class TestShippingRules:
    """Test shipping calculation rules."""
    
    def test_free_shipping_at_threshold(self):
        """Shipping is free at exactly 500,000 VND."""
        assert calculate_shipping(500_000) == 0
    
    def test_free_shipping_above_threshold(self):
        """Shipping is free above 500,000 VND."""
        assert calculate_shipping(600_000) == 0
        assert calculate_shipping(1_000_000) == 0
    
    def test_paid_shipping_below_threshold(self):
        """Shipping is 30,000 VND below 500,000 VND."""
        assert calculate_shipping(499_999) == 30_000
        assert calculate_shipping(100_000) == 30_000
        assert calculate_shipping(1) == 30_000
    
    def test_zero_subtotal(self):
        """Zero subtotal has shipping fee."""
        assert calculate_shipping(0) == 30_000


class TestStockValidation:
    """Test stock validation rules."""
    
    def test_valid_stock_request(self):
        """Requesting available stock is valid."""
        assert validate_stock(1, 5) is True
        assert validate_stock(5, 5) is True
        assert validate_stock(3, 10) is True
    
    def test_insufficient_stock(self):
        """Requesting more than available stock is invalid."""
        assert validate_stock(6, 5) is False
        assert validate_stock(100, 10) is False
    
    def test_zero_or_negative_request(self):
        """Zero or negative requests are invalid."""
        assert validate_stock(0, 5) is False
        assert validate_stock(-1, 5) is False
    
    def test_zero_stock(self):
        """Cannot request from zero stock."""
        assert validate_stock(1, 0) is False
    
    def test_exact_stock_match(self):
        """Can request exact stock amount."""
        assert validate_stock(10, 10) is True
