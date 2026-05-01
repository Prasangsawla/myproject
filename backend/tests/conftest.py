import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

import pytest

# Register asyncio mode for async tests
def pytest_configure(config):
    config.addinivalue_line("markers", "asyncio: mark test as async")
