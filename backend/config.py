import os
from typing import List

class Config:
    # Application
    APP_NAME: str = os.getenv('APP_NAME', 'Dharam Kaanta API')
    DEBUG: bool = os.getenv('DEBUG', 'True').lower() == 'true'
    API_V1_PREFIX: str = os.getenv('API_V1_PREFIX', '/api/v1')
    
    # Database
    DATABASE_URL: str = os.getenv('DATABASE_URL', 'postgresql://postgres:password@localhost:5432/dharam_kaanta')
    
    # Supabase (optional)
    SUPABASE_URL: str = os.getenv('SUPABASE_URL', '')
    SUPABASE_KEY: str = os.getenv('SUPABASE_KEY', '')
    SUPABASE_SERVICE_KEY: str = os.getenv('SUPABASE_SERVICE_KEY', '')
    
    # CORS
    ALLOWED_ORIGINS: List[str] = eval(os.getenv('ALLOWED_ORIGINS', '["http://localhost:5173", "https://prashant0731.github.io"]'))
    
    # Default values for users (used when initializing database)
    DEFAULT_OPERATOR_NAME: str = os.getenv('DEFAULT_OPERATOR_NAME', 'Operator 1')
    DEFAULT_OPERATOR_PIN: str = os.getenv('DEFAULT_OPERATOR_PIN', '1234')
    DEFAULT_ADMIN_NAME: str = os.getenv('DEFAULT_ADMIN_NAME', 'Admin')
    DEFAULT_ADMIN_PIN: str = os.getenv('DEFAULT_ADMIN_PIN', 'admin123')
    DEFAULT_OPERATOR_ROLE: str = os.getenv('DEFAULT_OPERATOR_ROLE', 'operator')
    DEFAULT_ADMIN_ROLE: str = os.getenv('DEFAULT_ADMIN_ROLE', 'admin')
    DEFAULT_VIEWER_NAME: str = os.getenv('DEFAULT_VIEWER_NAME', 'Viewer')
    DEFAULT_VIEWER_PIN: str = os.getenv('DEFAULT_VIEWER_PIN', '1234')
    DEFAULT_VIEWER_ROLE: str = os.getenv('DEFAULT_VIEWER_ROLE', 'viewer')
    
    # Default tyre type
    DEFAULT_TYRE_TYPE: str = os.getenv('DEFAULT_TYRE_TYPE', 'Radial')
    
    # Export settings
    EXPORT_APP_NAME: str = os.getenv('EXPORT_APP_NAME', 'Dharam Kaanta')
    EXPORT_SUBTITLE: str = os.getenv('EXPORT_SUBTITLE', 'Weighbridge Entries')

config = Config()
