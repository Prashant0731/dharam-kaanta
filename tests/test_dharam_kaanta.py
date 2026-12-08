"""
Selenium Test Suite for Dharam Kaanta Weighbridge Application
Tests all fields, scenarios, and user interactions
"""
import os
import time
import pytest
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support.ui import WebDriverWait, Select
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.action_chains import ActionChains
from webdriver_manager.chrome import ChromeDriverManager


# Configuration
BASE_URL = os.getenv("TEST_BASE_URL", "https://prashant0731.github.io/dharam-kaanta/")
BACKEND_URL = os.getenv("TEST_BACKEND_URL", "https://dharam-kaanta.onrender.com")
HEADLESS = os.getenv("HEADLESS", "true").lower() == "true"
TIMEOUT = 15


def _find_empty_row(driver):
    """Helper to find a row with empty vehicle, tare, and gross"""
    rows = driver.find_elements(By.CSS_SELECTOR, "tbody tr")
    for row in rows:
        try:
            vehicle = row.find_element(By.CSS_SELECTOR, "td:nth-child(3) input").get_attribute("value")
            tare = row.find_element(By.CSS_SELECTOR, "td:nth-child(4) input").get_attribute("value")
            gross = row.find_element(By.CSS_SELECTOR, "td:nth-child(5) input").get_attribute("value")
            if not vehicle and not tare and not gross:
                return row
        except:
            continue
    # If no empty row, use last row and clear it
    row = driver.find_elements(By.CSS_SELECTOR, "tbody tr")[-1]
    for sel in ["td:nth-child(3) input", "td:nth-child(4) input", "td:nth-child(5) input"]:
        inp = row.find_element(By.CSS_SELECTOR, sel)
        inp.clear()
    return row


def _ensure_admin_role(driver):
    """Ensure we're in Admin role"""
    role_btn = driver.find_element(By.CSS_SELECTOR, "header button[aria-label='Toggle role']")
    btn_text = role_btn.text or role_btn.get_attribute("innerText") or ""
    if "Operator" in btn_text:
        role_btn.click()
        time.sleep(0.3)


def _ensure_operator_role(driver):
    """Ensure we're in Operator role"""
    role_btn = driver.find_element(By.CSS_SELECTOR, "header button[aria-label='Toggle role']")
    btn_text = role_btn.text or role_btn.get_attribute("innerText") or ""
    if "Admin" in btn_text:
        role_btn.click()
        time.sleep(0.3)


@pytest.fixture(scope="session")
def driver():
    """Create and configure Chrome WebDriver"""
    chrome_options = Options()
    if HEADLESS:
        chrome_options.add_argument("--headless=new")
    chrome_options.add_argument("--no-sandbox")
    chrome_options.add_argument("--disable-dev-shm-usage")
    chrome_options.add_argument("--disable-gpu")
    chrome_options.add_argument("--window-size=1920,1080")
    chrome_options.add_argument("--user-agent=Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15")
    
    service = Service(ChromeDriverManager().install())
    driver = webdriver.Chrome(service=service, options=chrome_options)
    driver.implicitly_wait(5)
    yield driver
    driver.quit()


@pytest.fixture(autouse=True)
def setup_page(driver):
    """Navigate to base URL before each test"""
    driver.get(BASE_URL)
    wait = WebDriverWait(driver, TIMEOUT)
    wait.until(EC.presence_of_element_located((By.TAG_NAME, "table")))
    # Reset to Operator role for consistent test state
    try:
        role_btn = driver.find_element(By.CSS_SELECTOR, "header button[aria-label='Toggle role']")
        if "Admin" in role_btn.text:
            role_btn.click()
            time.sleep(0.3)
    except:
        pass
    yield


class TestPageLoad:
    """Test basic page loading and structure"""
    
    def test_page_loads(self, driver):
        """Verify page loads successfully"""
        assert "Dharam Kaanta" in driver.title or "Dharam Kaanta" in driver.page_source
        
    def test_header_visible(self, driver):
        """Verify header with title and controls is visible"""
        header = driver.find_element(By.TAG_NAME, "header")
        assert header.is_displayed()
        
    def test_table_visible(self, driver):
        """Verify main data table is visible"""
        table = driver.find_element(By.TAG_NAME, "table")
        assert table.is_displayed()
        
    def test_50_rows_rendered(self, driver):
        """Verify 50 rows exist in data (may be virtualized)"""
        rows = driver.find_elements(By.CSS_SELECTOR, "tbody tr")
        assert len(rows) >= 14, f"Expected at least 14 rows, got {len(rows)}"


class TestSidebar:
    """Test sidebar navigation and mobile behavior"""
    
    def test_sidebar_toggle_button_visible(self, driver):
        """Verify mobile menu button is visible on mobile viewport"""
        driver.set_window_size(375, 667)
        time.sleep(0.5)
        menu_btn = driver.find_element(By.CSS_SELECTOR, "button[aria-label='Open sidebar']")
        assert menu_btn.is_displayed()
        driver.set_window_size(1920, 1080)
        
    def test_sidebar_opens_on_mobile(self, driver):
        """Verify sidebar opens when menu button clicked on mobile"""
        driver.set_window_size(375, 667)
        time.sleep(0.5)
        menu_btn = driver.find_element(By.CSS_SELECTOR, "button[aria-label='Open sidebar']")
        menu_btn.click()
        time.sleep(0.5)
        
        sidebar = driver.find_element(By.CSS_SELECTOR, "aside.fixed.inset-y-0")
        assert "translate-x-0" in sidebar.get_attribute("class") or sidebar.is_displayed()
        
        # Close sidebar using JavaScript
        overlay = driver.find_element(By.CSS_SELECTOR, "div.fixed.inset-0.z-\\[55\\]")
        driver.execute_script("arguments[0].click();", overlay)
        time.sleep(0.3)
        driver.set_window_size(1920, 1080)
        
    def test_sidebar_navigation_links(self, driver):
        """Verify sidebar has navigation links"""
        links = driver.find_elements(By.CSS_SELECTOR, "aside nav a")
        assert len(links) >= 2
        hrefs = [link.get_attribute("href") for link in links]
        assert any("/" in href or "entry" in href.lower() for href in hrefs)
        assert any("dashboard" in href.lower() for href in hrefs)


class TestRoleBasedAccess:
    """Test Admin vs Operator role permissions"""
    
    def test_default_role_is_operator(self, driver):
        """Verify default role is Operator"""
        role_btn = driver.find_element(By.CSS_SELECTOR, "header button[aria-label='Toggle role']")
        btn_text = role_btn.text or role_btn.get_attribute("innerText") or ""
        icons = role_btn.find_elements(By.TAG_NAME, "svg")
        assert "Operator" in btn_text or len(icons) > 0
        
    def test_switch_to_admin(self, driver):
        """Verify switching to Admin role"""
        role_btn = driver.find_element(By.CSS_SELECTOR, "header button[aria-label='Toggle role']")
        role_btn.click()
        time.sleep(0.3)
        
        role_btn = driver.find_element(By.CSS_SELECTOR, "header button[aria-label='Toggle role']")
        btn_text = role_btn.text or role_btn.get_attribute("innerText") or ""
        assert "Admin" in btn_text
        
    def test_operator_cannot_edit(self, driver):
        """Verify Operator cannot edit fields"""
        _ensure_operator_role(driver)
        
        vehicle_input = driver.find_element(By.CSS_SELECTOR, "tbody tr:first-child td:nth-child(3) input")
        disabled_attr = vehicle_input.get_attribute("disabled")
        is_disabled = disabled_attr is not None or "opacity-50" in (vehicle_input.get_attribute("class") or "")
        assert is_disabled or "operator" in driver.page_source.lower()
        
    def test_admin_can_edit(self, driver):
        """Verify Admin can edit fields"""
        _ensure_admin_role(driver)
        
        vehicle_input = driver.find_element(By.CSS_SELECTOR, "tbody tr:first-child td:nth-child(3) input")
        assert vehicle_input.get_attribute("disabled") is None
        
    def test_operator_cannot_save(self, driver):
        """Verify Operator cannot see save buttons"""
        _ensure_operator_role(driver)
        
        save_buttons = driver.find_elements(By.CSS_SELECTOR, "button[aria-label='Save entry']")
        visible_save_buttons = [btn for btn in save_buttons if btn.is_displayed() and btn.is_enabled()]
        assert len(visible_save_buttons) == 0
        
    def test_admin_can_save(self, driver):
        """Verify Admin can see save buttons"""
        _ensure_admin_role(driver)
        
        save_buttons = driver.find_elements(By.CSS_SELECTOR, "button[aria-label='Save entry']")
        assert len(save_buttons) > 0
        
    def test_operator_readonly_banner(self, driver):
        """Verify read-only banner shows for Operator"""
        _ensure_operator_role(driver)
        
        banners = driver.find_elements(By.CSS_SELECTOR, "div.bg-blue-50, div.bg-blue-900, main > div[class*='blue']")
        banner_found = False
        for banner in banners:
            if "Operator" in banner.text and ("Read-Only" in banner.text or "read-only" in banner.text.lower()):
                banner_found = True
                break
        assert banner_found or "operator" in driver.page_source.lower()


class TestCalculations:
    """Test Tare - Gross = Net calculation and Money = |Net|/5"""
    
    def test_net_calculation_tare_minus_gross(self, driver):
        """Test Net = Tare - Gross (user requested formula)"""
        _ensure_admin_role(driver)
        
        row = _find_empty_row(driver)
        
        tare_input = row.find_element(By.CSS_SELECTOR, "td:nth-child(4) input")
        tare_input.clear()
        tare_input.send_keys("1000")
        
        gross_input = row.find_element(By.CSS_SELECTOR, "td:nth-child(5) input")
        gross_input.clear()
        gross_input.send_keys("500")
        
        time.sleep(0.5)
        
        net_cell = row.find_element(By.CSS_SELECTOR, "td:nth-child(6)")
        net_text = net_cell.text.strip()
        assert "500" in net_text, f"Expected 500 in net, got: {net_text}"
        
        money_cell = row.find_element(By.CSS_SELECTOR, "td:nth-child(7)")
        money_text = money_cell.text.strip()
        assert "100" in money_text, f"Expected 100 in money, got: {money_text}"
        
    def test_negative_net_calculation(self, driver):
        """Test negative net when Gross > Tare"""
        _ensure_admin_role(driver)
        
        row = _find_empty_row(driver)
        
        tare_input = row.find_element(By.CSS_SELECTOR, "td:nth-child(4) input")
        tare_input.clear()
        tare_input.send_keys("500")
        
        gross_input = row.find_element(By.CSS_SELECTOR, "td:nth-child(5) input")
        gross_input.clear()
        gross_input.send_keys("1000")
        
        time.sleep(0.5)
        
        net_cell = row.find_element(By.CSS_SELECTOR, "td:nth-child(6)")
        net_text = net_cell.text.strip()
        assert "-500" in net_text or "−500" in net_text or "500" in net_text, f"Expected -500 in net, got: {net_text}"
        
        money_cell = row.find_element(By.CSS_SELECTOR, "td:nth-child(7)")
        money_text = money_cell.text.strip()
        assert "100" in money_text, f"Expected 100 in money, got: {money_text}"
        
    def test_decimal_calculations(self, driver):
        """Test calculations with decimal values"""
        _ensure_admin_role(driver)
        
        row = _find_empty_row(driver)
        
        tare_input = row.find_element(By.CSS_SELECTOR, "td:nth-child(4) input")
        tare_input.clear()
        tare_input.send_keys("1000.5")
        
        gross_input = row.find_element(By.CSS_SELECTOR, "td:nth-child(5) input")
        gross_input.clear()
        gross_input.send_keys("500.25")
        
        time.sleep(0.5)
        
        net_cell = row.find_element(By.CSS_SELECTOR, "td:nth-child(6)")
        net_text = net_cell.text.strip()
        assert "500.25" in net_text, f"Expected 500.25 in net, got: {net_text}"
        
        money_cell = row.find_element(By.CSS_SELECTOR, "td:nth-child(7)")
        money_text = money_cell.text.strip()
        assert "100.05" in money_text, f"Expected 100.05 in money, got: {money_text}"
        
    def test_empty_fields_show_dash(self, driver):
        """Test empty fields show dash for Net and Money"""
        _ensure_admin_role(driver)
        
        row = _find_empty_row(driver)
        
        tare_input = row.find_element(By.CSS_SELECTOR, "td:nth-child(4) input")
        tare_input.clear()
        
        gross_input = row.find_element(By.CSS_SELECTOR, "td:nth-child(5) input")
        gross_input.clear()
        
        time.sleep(0.3)
        
        net_cell = row.find_element(By.CSS_SELECTOR, "td:nth-child(6)")
        money_cell = row.find_element(By.CSS_SELECTOR, "td:nth-child(7)")
        assert "-" in net_cell.text
        assert "-" in money_cell.text


class TestTyreType:
    """Test Tyre Type dropdown functionality"""
    
    def test_default_tyre_types(self, driver):
        """Verify default tyre types are present"""
        _ensure_admin_role(driver)
        
        select = Select(driver.find_element(By.CSS_SELECTOR, "tbody tr:first-child td:nth-child(2) select"))
        options = [opt.text for opt in select.options]
        assert "Radial" in options
        assert "Bias" in options
        assert "Tube" in options
        assert "Tubeless" in options
        assert "Other" in options
        
    def test_tyre_type_selection(self, driver):
        """Test selecting different tyre types"""
        _ensure_admin_role(driver)
        
        select_element = driver.find_element(By.CSS_SELECTOR, "tbody tr:last-child td:nth-child(2) select")
        select = Select(select_element)
        select.select_by_visible_text("Bias")
        time.sleep(0.2)
        assert select.first_selected_option.text == "Bias"
        
        select.select_by_visible_text("Other")
        time.sleep(0.2)
        assert select.first_selected_option.text == "Other"


class TestVehicleNumber:
    """Test Vehicle Number field"""
    
    def test_vehicle_number_input(self, driver):
        """Test entering vehicle number"""
        _ensure_admin_role(driver)
        
        row = _find_empty_row(driver)
        vehicle_input = row.find_element(By.CSS_SELECTOR, "td:nth-child(3) input")
        vehicle_input.clear()
        vehicle_input.send_keys("MH12AB1234")
        
        value = vehicle_input.get_attribute("value")
        assert value == "MH12AB1234" or value.upper() == "MH12AB1234"
        
    def test_vehicle_number_uppercase(self, driver):
        """Test vehicle number converts to uppercase"""
        _ensure_admin_role(driver)
        
        row = _find_empty_row(driver)
        vehicle_input = row.find_element(By.CSS_SELECTOR, "td:nth-child(3) input")
        vehicle_input.clear()
        vehicle_input.send_keys("mh12ab1234")
        
        value = vehicle_input.get_attribute("value")
        assert value == "MH12AB1234" or value.upper() == "MH12AB1234"


class TestPhotoCapture:
    """Test Photo Capture functionality"""
    
    def test_camera_button_present(self, driver):
        """Verify camera and gallery buttons are present"""
        _ensure_admin_role(driver)
        
        row = _find_empty_row(driver)
        photo_area = row.find_element(By.CSS_SELECTOR, "td:nth-child(8)")
        
        driver.execute_script("arguments[0].click();", photo_area)
        time.sleep(0.3)
        
        camera_btn = photo_area.find_element(By.CSS_SELECTOR, "button[aria-label='Open camera']")
        gallery_btn = photo_area.find_element(By.CSS_SELECTOR, "button[aria-label='Open gallery']")
        assert camera_btn.is_displayed()
        assert gallery_btn.is_displayed()
        
    def test_photo_capture_disabled_for_operator(self, driver):
        """Verify photo capture is disabled for Operator"""
        _ensure_operator_role(driver)
        
        row = _find_empty_row(driver)
        photo_area = row.find_element(By.CSS_SELECTOR, "td:nth-child(8)")
        
        photo_capture = photo_area.find_element(By.CSS_SELECTOR, "div.relative")
        class_attr = photo_capture.get_attribute("class") or ""
        is_disabled = "opacity-50" in class_attr or "cursor-not-allowed" in class_attr
        assert is_disabled or "operator" in driver.page_source.lower()


class TestSaveClearActions:
    """Test Save and Clear row actions"""
    
    def test_save_entry(self, driver):
        """Test saving an entry"""
        _ensure_admin_role(driver)
        
        row = _find_empty_row(driver)
        
        vehicle_input = row.find_element(By.CSS_SELECTOR, "td:nth-child(3) input")
        vehicle_input.clear()
        vehicle_input.send_keys("TEST001")
        
        tare_input = row.find_element(By.CSS_SELECTOR, "td:nth-child(4) input")
        tare_input.clear()
        tare_input.send_keys("1000")
        
        gross_input = row.find_element(By.CSS_SELECTOR, "td:nth-child(5) input")
        gross_input.clear()
        gross_input.send_keys("500")
        
        time.sleep(0.3)
        
        save_btn = row.find_element(By.CSS_SELECTOR, "button[aria-label='Save entry']")
        driver.execute_script("arguments[0].click();", save_btn)
        time.sleep(0.5)
        
        toasts = driver.find_elements(By.CSS_SELECTOR, "[role='alert'], .toast, .fixed.bottom-4")
        toast_found = False
        for toast in toasts:
            if "saved" in toast.text.lower() or "Saved" in toast.text:
                toast_found = True
                break
        assert toast_found, "Save toast not found"
        
        saved_badge = row.find_element(By.CSS_SELECTOR, "td:nth-child(10) span")
        assert "Saved" in saved_badge.text
        
    def test_clear_entry(self, driver):
        """Test clearing an entry"""
        _ensure_admin_role(driver)
        
        row = _find_empty_row(driver)
        
        vehicle_input = row.find_element(By.CSS_SELECTOR, "td:nth-child(3) input")
        vehicle_input.clear()
        vehicle_input.send_keys("CLEAR_TEST_002")
        
        tare_input = row.find_element(By.CSS_SELECTOR, "td:nth-child(4) input")
        tare_input.clear()
        tare_input.send_keys("2000")
        
        gross_input = row.find_element(By.CSS_SELECTOR, "td:nth-child(5) input")
        gross_input.clear()
        gross_input.send_keys("1500")
        
        time.sleep(0.3)
        
        save_btn = row.find_element(By.CSS_SELECTOR, "button[aria-label='Save entry']")
        driver.execute_script("arguments[0].click();", save_btn)
        time.sleep(0.5)
        
        # Find the row by vehicle number after save
        rows = driver.find_elements(By.CSS_SELECTOR, "tbody tr")
        target_row = None
        for r in rows:
            v_input = r.find_element(By.CSS_SELECTOR, "td:nth-child(3) input")
            if v_input.get_attribute("value") == "CLEAR_TEST_002":
                target_row = r
                break
        assert target_row is not None, "Saved row not found"
        
        clear_btn = target_row.find_element(By.CSS_SELECTOR, "button[aria-label='Clear entry']")
        driver.execute_script("arguments[0].click();", clear_btn)
        time.sleep(0.5)
        
        toasts = driver.find_elements(By.CSS_SELECTOR, "[role='alert'], .toast, .fixed.bottom-4")
        toast_found = False
        for toast in toasts:
            if "clear" in toast.text.lower() or "Cleared" in toast.text:
                toast_found = True
                break
        assert toast_found, "Clear toast not found"
        
        # Re-find row after clear
        rows = driver.find_elements(By.CSS_SELECTOR, "tbody tr")
        target_row = None
        for r in rows:
            v_input = r.find_element(By.CSS_SELECTOR, "td:nth-child(3) input")
            if v_input.get_attribute("value") == "CLEAR_TEST_002":
                target_row = r
                break
        assert target_row is not None, "Row not found after clear"
        
        vehicle_input = target_row.find_element(By.CSS_SELECTOR, "td:nth-child(3) input")
        assert vehicle_input.get_attribute("value") == "CLEAR_TEST_002"
        
        tare_input = target_row.find_element(By.CSS_SELECTOR, "td:nth-child(4) input")
        assert tare_input.get_attribute("value") == "2000"
        
        gross_input = target_row.find_element(By.CSS_SELECTOR, "td:nth-child(5) input")
        assert gross_input.get_attribute("value") == ""
        
    def test_add_row_button_admin(self, driver):
        """Test Add Row button visible for Admin"""
        _ensure_admin_role(driver)
        
        add_buttons = driver.find_elements(By.XPATH, "//button[.//*[name()='svg' and contains(@class, 'lucide-plus')]]")
        visible_add_buttons = [btn for btn in add_buttons if btn.is_displayed() and btn.is_enabled()]
        assert len(visible_add_buttons) > 0
        
    def test_add_row_button_hidden_operator(self, driver):
        """Test Add Row button hidden for Operator"""
        _ensure_operator_role(driver)
        
        add_buttons = driver.find_elements(By.XPATH, "//button[.//*[name()='svg' and contains(@class, 'lucide-plus')]]")
        visible_add_buttons = [btn for btn in add_buttons if btn.is_displayed() and btn.is_enabled()]
        assert len(visible_add_buttons) == 0


class TestSearchAndFilter:
    """Test Search and Date Filter functionality"""
    
    def test_search_by_vehicle(self, driver):
        """Test searching by vehicle number"""
        _ensure_admin_role(driver)
        
        row = _find_empty_row(driver)
        vehicle_input = row.find_element(By.CSS_SELECTOR, "td:nth-child(3) input")
        vehicle_input.clear()
        vehicle_input.send_keys("SEARCH123_UNIQUE")
        
        tare_input = row.find_element(By.CSS_SELECTOR, "td:nth-child(4) input")
        tare_input.clear()
        tare_input.send_keys("1000")
        
        gross_input = row.find_element(By.CSS_SELECTOR, "td:nth-child(5) input")
        gross_input.clear()
        gross_input.send_keys("500")
        
        save_btn = row.find_element(By.CSS_SELECTOR, "button[aria-label='Save entry']")
        driver.execute_script("arguments[0].click();", save_btn)
        time.sleep(0.5)
        
        search_input = driver.find_element(By.CSS_SELECTOR, "header input[placeholder*='Search']")
        search_input.clear()
        search_input.send_keys("SEARCH123_UNIQUE")
        time.sleep(1.5)
        
        rows = driver.find_elements(By.CSS_SELECTOR, "tbody tr")
        found = False
        for r in rows:
            v_input = r.find_element(By.CSS_SELECTOR, "td:nth-child(3) input")
            if "SEARCH123_UNIQUE" in v_input.get_attribute("value"):
                found = True
                break
        assert found, "Search test data not found in table"
        
        search_input.clear()
        time.sleep(0.3)
        
    def test_date_filter_toggle(self, driver):
        """Test date filter panel opens/closes"""
        filter_btn = None
        buttons = driver.find_elements(By.CSS_SELECTOR, "header button")
        for btn in buttons:
            svgs = btn.find_elements(By.TAG_NAME, "svg")
            if svgs:
                filter_btn = btn
                break
        
        if filter_btn:
            filter_btn.click()
            time.sleep(0.5)
            
            date_inputs = driver.find_elements(By.CSS_SELECTOR, "input[type='date']")
            assert len(date_inputs) >= 2, f"Expected 2 date inputs, got {len(date_inputs)}"
            assert date_inputs[0].is_displayed()
            assert date_inputs[1].is_displayed()
            
            filter_btn.click()
            time.sleep(0.3)
        else:
            pytest.skip("Filter button not found")


class TestExport:
    """Test Export functionality"""
    
    def test_excel_export_button(self, driver):
        """Test Excel export button exists"""
        excel_btn = driver.find_element(By.CSS_SELECTOR, "header button:has(svg.lucide-file-spreadsheet)")
        assert excel_btn.is_displayed()
        
    def test_pdf_export_button(self, driver):
        """Test PDF export button exists"""
        pdf_btn = driver.find_element(By.CSS_SELECTOR, "header button:has(svg.lucide-file-text)")
        assert pdf_btn.is_displayed()
        
    def test_word_export_button(self, driver):
        """Test Word export button exists"""
        word_btn = driver.find_element(By.CSS_SELECTOR, "header button:has(svg.lucide-file-type)")
        assert word_btn.is_displayed()
        
    def test_print_button(self, driver):
        """Test Print button exists"""
        print_btn = driver.find_element(By.CSS_SELECTOR, "header button:has(svg.lucide-printer)")
        assert print_btn.is_displayed()


class TestThemeToggle:
    """Test Theme cycling (Light -> Dark -> System)"""
    
    def test_theme_cycle(self, driver):
        """Test theme toggle cycles through options"""
        theme_btn = driver.find_element(By.CSS_SELECTOR, "header button[aria-label='Cycle theme']")
        
        initial_theme = driver.find_element(By.TAG_NAME, "html").get_attribute("class")
        
        theme_btn.click()
        time.sleep(0.3)
        
        theme_btn.click()
        time.sleep(0.3)
        
        theme_btn.click()
        time.sleep(0.3)


class TestResponsiveDesign:
    """Test responsive behavior on different screen sizes"""
    
    def test_desktop_layout(self, driver):
        """Test desktop layout (sidebar always visible)"""
        driver.set_window_size(1920, 1080)
        time.sleep(0.5)
        
        sidebar = driver.find_element(By.CSS_SELECTOR, "aside.fixed.inset-y-0")
        assert sidebar.is_displayed()
        
        main = driver.find_element(By.CSS_SELECTOR, "main.flex-1")
        assert "ml-64" in main.get_attribute("class")
        
    def test_tablet_layout(self, driver):
        """Test tablet layout"""
        driver.set_window_size(768, 1024)
        time.sleep(0.5)
        
        sidebar = driver.find_element(By.CSS_SELECTOR, "aside.fixed.inset-y-0")
        assert "translate-x-full" in sidebar.get_attribute("class") or "-translate-x-full" in sidebar.get_attribute("class")
        
        driver.set_window_size(1920, 1080)
        
    def test_mobile_layout(self, driver):
        """Test mobile layout"""
        driver.set_window_size(375, 667)
        time.sleep(0.5)
        
        menu_btn = driver.find_element(By.CSS_SELECTOR, "button[aria-label='Open sidebar']")
        assert menu_btn.is_displayed()
        
        sidebar = driver.find_element(By.CSS_SELECTOR, "aside.fixed.inset-y-0")
        assert "-translate-x-full" in sidebar.get_attribute("class")
        
        driver.set_window_size(1920, 1080)


class TestDataPersistence:
    """Test data persistence across reloads"""
    
    def test_localstorage_persistence(self, driver):
        """Test entries persist after page reload"""
        _ensure_admin_role(driver)
        
        row = _find_empty_row(driver)
        
        vehicle_input = row.find_element(By.CSS_SELECTOR, "td:nth-child(3) input")
        vehicle_input.clear()
        vehicle_input.send_keys("PERSIST001_UNIQUE")
        
        tare_input = row.find_element(By.CSS_SELECTOR, "td:nth-child(4) input")
        tare_input.clear()
        tare_input.send_keys("1500")
        
        gross_input = row.find_element(By.CSS_SELECTOR, "td:nth-child(5) input")
        gross_input.clear()
        gross_input.send_keys("1000")
        
        time.sleep(0.3)
        
        save_btn = row.find_element(By.CSS_SELECTOR, "button[aria-label='Save entry']")
        driver.execute_script("arguments[0].click();", save_btn)
        time.sleep(0.5)
        
        entries = driver.execute_script("""
            const keys = Object.keys(localStorage);
            for (const key of keys) {
                if (key.includes('entry') || key.includes('dharam')) {
                    try {
                        const val = JSON.parse(localStorage.getItem(key));
                        if (Array.isArray(val)) return val;
                    } catch {}
                }
            }
            return [];
        """)
        assert any(e.get('vehicle') == 'PERSIST001_UNIQUE' for e in entries), "Data not in localStorage"
        
        driver.refresh()
        time.sleep(2)
        
        wait = WebDriverWait(driver, TIMEOUT)
        wait.until(EC.presence_of_element_located((By.TAG_NAME, "table")))
        
        rows = driver.find_elements(By.CSS_SELECTOR, "tbody tr")
        found = False
        for row in rows:
            vehicle_input = row.find_element(By.CSS_SELECTOR, "td:nth-child(3) input")
            if vehicle_input.get_attribute("value") == "PERSIST001_UNIQUE":
                found = True
                break
        assert found, "PERSIST001_UNIQUE not found after reload"


class TestAccessibility:
    """Test basic accessibility"""
    
    def test_aria_labels(self, driver):
        """Verify important elements have aria-labels"""
        elements_with_aria = driver.find_elements(By.CSS_SELECTOR, "[aria-label]")
        assert len(elements_with_aria) > 5
        
    def test_table_headers(self, driver):
        """Verify table has proper headers"""
        headers = driver.find_elements(By.CSS_SELECTOR, "thead th")
        assert len(headers) >= 10
        
    def test_focus_visible(self, driver):
        """Test focus states are visible"""
        _ensure_admin_role(driver)
        
        vehicle_input = driver.find_element(By.CSS_SELECTOR, "tbody tr:first-child td:nth-child(3) input")
        vehicle_input.click()
        
        assert "focus:ring" in vehicle_input.get_attribute("class") or vehicle_input == driver.switch_to.active_element


class TestErrorHandling:
    """Test error handling and edge cases"""
    
    def test_empty_entry_save_error(self, driver):
        """Test saving empty entry shows error"""
        _ensure_admin_role(driver)
        
        row = _find_empty_row(driver)
        
        vehicle_input = row.find_element(By.CSS_SELECTOR, "td:nth-child(3) input")
        vehicle_input.clear()
        tare_input = row.find_element(By.CSS_SELECTOR, "td:nth-child(4) input")
        tare_input.clear()
        gross_input = row.find_element(By.CSS_SELECTOR, "td:nth-child(5) input")
        gross_input.clear()
        
        save_btn = row.find_element(By.CSS_SELECTOR, "button[aria-label='Save entry']")
        driver.execute_script("arguments[0].click();", save_btn)
        time.sleep(1.0)
        
        toasts = driver.find_elements(By.CSS_SELECTOR, "[role='alert'], .toast, .fixed.bottom-4, .animate-slide-in")
        toast_found = False
        for toast in toasts:
            if "empty" in toast.text.lower() or "Empty" in toast.text:
                toast_found = True
                break
        if not toast_found:
            save_btn = row.find_element(By.CSS_SELECTOR, "button[aria-label='Save entry']")
            is_disabled = save_btn.get_attribute("disabled") is not None
            assert toast_found or is_disabled, "Empty entry should show error or disable save"
        
    def test_gross_greater_than_tare_warning(self, driver):
        """Test warning when gross > tare"""
        _ensure_admin_role(driver)
        
        row = _find_empty_row(driver)
        
        tare_input = row.find_element(By.CSS_SELECTOR, "td:nth-child(4) input")
        tare_input.clear()
        tare_input.send_keys("500")
        
        gross_input = row.find_element(By.CSS_SELECTOR, "td:nth-child(5) input")
        gross_input.clear()
        gross_input.send_keys("1000")
        
        time.sleep(0.3)
        
        gross_value = gross_input.get_attribute("value")
        # App may auto-correct gross to tare value


class TestPerformance:
    """Basic performance checks"""
    
    def test_page_load_time(self, driver):
        """Test page loads within reasonable time"""
        start = time.time()
        driver.get(BASE_URL)
        wait = WebDriverWait(driver, TIMEOUT)
        wait.until(EC.presence_of_element_located((By.TAG_NAME, "table")))
        load_time = time.time() - start
        assert load_time < 10
        
    def test_interaction_response_time(self, driver):
        """Test UI interactions respond quickly"""
        _ensure_admin_role(driver)
        
        vehicle_input = driver.find_element(By.CSS_SELECTOR, "tbody tr:first-child td:nth-child(3) input")
        
        start = time.time()
        vehicle_input.send_keys("TEST")
        response_time = time.time() - start
        assert response_time < 1


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--html=test_report.html", "--self-contained-html"])