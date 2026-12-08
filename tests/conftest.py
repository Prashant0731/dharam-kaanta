"""
Pytest configuration for Dharam Kaanta Selenium tests
"""
import pytest
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.chrome.service import Service
from webdriver_manager.chrome import ChromeDriverManager


def pytest_configure(config):
    """Configure pytest"""
    config.addinivalue_line(
        "markers", "slow: marks tests as slow"
    )
    config.addinivalue_line(
        "markers", "mobile: marks tests as mobile viewport tests"
    )


@pytest.fixture(scope="session", autouse=True)
def setup_test_environment():
    """Setup test environment"""
    # Ensure test directories exist
    import os
    os.makedirs("test_results", exist_ok=True)
    os.makedirs("screenshots", exist_ok=True)
    yield
    # Cleanup if needed


@pytest.fixture(scope="function")
def screenshot_on_failure(request, driver):
    """Take screenshot on test failure"""
    yield
    if request.node.rep_call.failed:
        import os
        from datetime import datetime
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        test_name = request.node.name.replace("/", "_").replace(":", "_")
        filename = f"screenshots/{test_name}_{timestamp}.png"
        os.makedirs(os.path.dirname(filename), exist_ok=True)
        driver.save_screenshot(filename)
        print(f"\nScreenshot saved: {filename}")


@pytest.hookimpl(tryfirst=True, hookwrapper=True)
def pytest_runtest_makereport(item, call):
    """Hook to capture test result for screenshot fixture"""
    outcome = yield
    rep = outcome.get_result()
    setattr(item, f"rep_{rep.when}", rep)