# Dharam Kaanta Selenium Test Suite

Comprehensive end-to-end tests for the Dharam Kaanta Weighbridge Management application.

## Test Coverage

| Test Class | Scenarios |
|------------|-----------|
| **TestPageLoad** | Page load, header, table, 50 rows rendered |
| **TestSidebar** | Mobile sidebar toggle, navigation links, iOS Safari fixes |
| **TestRoleBasedAccess** | Admin vs Operator permissions (CRUD vs read-only) |
| **TestCalculations** | Tare - Gross = Net, Money = \|Net\|/5, decimals, negatives |
| **TestTyreType** | Default types, selection, "Other" option |
| **TestVehicleNumber** | Input, uppercase conversion |
| **TestPhotoCapture** | Camera/Gallery buttons, Operator disabled state |
| **TestSaveClearActions** | Save, Clear, Add Row, preserved fields |
| **TestSearchAndFilter** | Vehicle search, date filter toggle |
| **TestExport** | Excel, PDF, Word, Print buttons |
| **TestThemeToggle** | Light → Dark → System cycling |
| **TestResponsiveDesign** | Desktop, tablet, mobile layouts |
| **TestDataPersistence** | localStorage persistence across reloads |
| **TestAccessibility** | ARIA labels, table headers, focus states |
| **TestErrorHandling** | Empty entry error, gross > tare warning |
| **TestPerformance** | Page load time, interaction response |

## Prerequisites

```bash
# Install Python dependencies
pip install -r requirements.txt

# Or use the runner script
python run_tests.py --install-deps
```

## Running Tests

### Basic Usage

```bash
# Run all tests headless (CI mode)
python run_tests.py

# Run with visible browser
python run_tests.py --headed

# Run against deployed URL
python run_tests.py --url https://prashant0731.github.io/dharam-kaanta/

# Run against local dev server
python run_tests.py --url http://localhost:5173/dharam-kaanta/

# Run only mobile viewport tests
python run_tests.py --mark mobile

# Generate HTML report
python run_tests.py --html-report

# Run in parallel (faster)
python run_tests.py --parallel
```

### Environment Variables

```bash
# Custom base URL
export TEST_BASE_URL=https://your-domain.com/dharam-kaanta/

# Custom backend URL
export TEST_BACKEND_URL=https://your-backend.onrender.com

# Disable headless mode
export HEADLESS=false

# Run tests
python run_tests.py
```

### Direct pytest

```bash
# Run specific test class
pytest test_dharam_kaanta.py::TestCalculations -v

# Run specific test
pytest test_dharam_kaanta.py::TestCalculations::test_net_calculation_tare_minus_gross -v

# Run with markers
pytest test_dharam_kaanta.py -m "not slow" -v

# Generate report
pytest test_dharam_kaanta.py --html=test_results/report.html --self-contained-html
```

## Test Configuration

### Mobile Testing

Tests automatically test mobile viewport (375x667) for:
- Sidebar toggle functionality
- Touch interactions
- iOS Safari specific behaviors

### Role Testing

Tests verify both roles:
- **Operator** (default): Read-only, no save/clear/add buttons
- **Admin**: Full CRUD access, all buttons visible

### Calculation Verification

Tests verify the exact formula requested:
- **Net = Tare - Gross** (not Gross - Tare)
- **Money = |Net| / 5** (absolute value, rate per 5kg)
- Negative net values supported
- Decimal precision maintained

## CI/CD Integration

### GitHub Actions

```yaml
- name: Run Selenium Tests
  run: |
    cd tests
    pip install -r requirements.txt
    python run_tests.py --url https://prashant0731.github.io/dharam-kaanta/ --html-report
```

### Test Against Staging

```bash
# Test staging deployment
TEST_BASE_URL=https://staging.example.com/dharam-kaanta/ python run_tests.py
```

## Screenshots on Failure

Screenshots are automatically saved to `screenshots/` directory when tests fail.

## Debugging

```bash
# Run single test with browser visible
HEADLESS=false python -m pytest test_dharam_kaanta.py::TestCalculations::test_net_calculation_tare_minus_gross -v -s

# Pause on failure
python -m pytest test_dharam_kaanta.py --pdb
```

## Common Issues

| Issue | Solution |
|-------|----------|
| ChromeDriver version mismatch | Run `python run_tests.py --install-deps` |
| Element not found | Increase `TIMEOUT` in test file |
| Mobile tests fail | Check `HEADLESS=false` for debugging |
| Flaky tests | Run with `--tb=short` for cleaner output |

## Extending Tests

Add new test classes in `test_dharam_kaanta.py`:

```python
class TestNewFeature:
    def test_new_functionality(self, driver):
        # Your test code here
        pass
```

Use existing fixtures: `driver`, `setup_page`, `screenshot_on_failure`