"""Business rules for shipping and stock."""


def calculate_shipping(subtotal: int) -> int:
    """
    Calculate shipping fee.
    
    Rules:
    - Free shipping if subtotal >= 500,000 VND
    - Otherwise 30,000 VND
    
    Args:
        subtotal: Order subtotal in VND
        
    Returns:
        Shipping fee in VND
    """
    return 0 if subtotal >= 500_000 else 30_000


def validate_stock(requested: int, available: int) -> bool:
    """
    Validate if requested quantity is available in stock.
    
    Args:
        requested: Requested quantity
        available: Available stock
        
    Returns:
        True if stock is sufficient, False otherwise
    """
    return requested > 0 and requested <= available
