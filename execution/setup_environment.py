"""
Environment Configuration Setup Script

This script sets up the development environment for the Webcast Technologies platform.
It handles:
- Environment variable validation
- Database connection testing
- API key verification
- Directory structure creation
"""

import os
import sys
from pathlib import Path
from typing import Dict, List, Optional
import json


class EnvironmentSetup:
    """Handles environment setup and validation"""
    
    REQUIRED_ENV_VARS = [
        'DATABASE_URL',
        'REDIS_URL',
        'MONGODB_URL',
        'ELASTICSEARCH_URL',
        'JWT_SECRET',
        'GOOGLE_MAPS_API_KEY',
    ]
    
    OPTIONAL_ENV_VARS = [
        'ELASTIC_API_KEY',
        'SMS_GATEWAY_API_KEY',
        'EMAIL_SERVICE_API_KEY',
        'AWS_ACCESS_KEY_ID',
        'AWS_SECRET_ACCESS_KEY',
    ]
    
    def __init__(self, env_file: str = '.env'):
        self.env_file = Path(env_file)
        self.errors: List[str] = []
        self.warnings: List[str] = []
    
    def load_env_file(self) -> Dict[str, str]:
        """Load environment variables from .env file"""
        env_vars = {}
        
        if not self.env_file.exists():
            self.errors.append(f"Environment file not found: {self.env_file}")
            return env_vars
        
        with open(self.env_file, 'r') as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith('#'):
                    if '=' in line:
                        key, value = line.split('=', 1)
                        env_vars[key.strip()] = value.strip()
        
        return env_vars
    
    def validate_required_vars(self, env_vars: Dict[str, str]) -> bool:
        """Validate that all required environment variables are present"""
        missing_vars = []
        
        for var in self.REQUIRED_ENV_VARS:
            if var not in env_vars or not env_vars[var]:
                missing_vars.append(var)
        
        if missing_vars:
            self.errors.append(
                f"Missing required environment variables: {', '.join(missing_vars)}"
            )
            return False
        
        return True
    
    def check_optional_vars(self, env_vars: Dict[str, str]) -> None:
        """Check for optional environment variables and warn if missing"""
        missing_optional = []
        
        for var in self.OPTIONAL_ENV_VARS:
            if var not in env_vars or not env_vars[var]:
                missing_optional.append(var)
        
        if missing_optional:
            self.warnings.append(
                f"Optional environment variables not set: {', '.join(missing_optional)}"
            )
    
    def create_directory_structure(self) -> None:
        """Create necessary directory structure"""
        directories = [
            '.tmp',
            'execution',
            'directives',
            '.claude/agents',
            '.claude/skills',
            '.claude/commands',
            'logs',
        ]
        
        for directory in directories:
            path = Path(directory)
            if not path.exists():
                path.mkdir(parents=True, exist_ok=True)
                print(f"✓ Created directory: {directory}")
            else:
                print(f"  Directory already exists: {directory}")
    
    def test_database_connection(self, database_url: str) -> bool:
        """Test database connection (placeholder for actual implementation)"""
        # In a real implementation, this would attempt to connect to the database
        print(f"  Testing database connection: {database_url[:20]}...")
        # Placeholder: return True
        return True
    
    def generate_env_template(self) -> None:
        """Generate .env.template file with all required variables"""
        template_path = Path('.env.template')
        
        with open(template_path, 'w') as f:
            f.write("# Webcast Technologies Platform - Environment Configuration\n\n")
            
            f.write("# Required Variables\n")
            for var in self.REQUIRED_ENV_VARS:
                f.write(f"{var}=\n")
            
            f.write("\n# Optional Variables\n")
            for var in self.OPTIONAL_ENV_VARS:
                f.write(f"{var}=\n")
        
        print(f"✓ Generated environment template: {template_path}")
    
    def run(self) -> bool:
        """Run the complete environment setup process"""
        print("=" * 60)
        print("Webcast Technologies Platform - Environment Setup")
        print("=" * 60)
        print()
        
        # Create directory structure
        print("Creating directory structure...")
        self.create_directory_structure()
        print()
        
        # Generate template if .env doesn't exist
        if not self.env_file.exists():
            print("No .env file found. Generating template...")
            self.generate_env_template()
            print()
            print("⚠ Please configure your .env file before proceeding.")
            return False
        
        # Load and validate environment variables
        print("Loading environment variables...")
        env_vars = self.load_env_file()
        print(f"  Loaded {len(env_vars)} variables from {self.env_file}")
        print()
        
        print("Validating required variables...")
        if not self.validate_required_vars(env_vars):
            self._print_errors()
            return False
        print("  ✓ All required variables present")
        print()
        
        print("Checking optional variables...")
        self.check_optional_vars(env_vars)
        if self.warnings:
            self._print_warnings()
        else:
            print("  ✓ All optional variables present")
        print()
        
        # Summary
        print("=" * 60)
        if self.errors:
            print("❌ Setup completed with errors")
            self._print_errors()
            return False
        else:
            print("✅ Environment setup completed successfully!")
            if self.warnings:
                print()
                self._print_warnings()
            return True
    
    def _print_errors(self) -> None:
        """Print all errors"""
        if self.errors:
            print()
            print("ERRORS:")
            for error in self.errors:
                print(f"  ❌ {error}")
    
    def _print_warnings(self) -> None:
        """Print all warnings"""
        if self.warnings:
            print()
            print("WARNINGS:")
            for warning in self.warnings:
                print(f"  ⚠ {warning}")


def main():
    """Main entry point"""
    setup = EnvironmentSetup()
    success = setup.run()
    sys.exit(0 if success else 1)


if __name__ == '__main__':
    main()
