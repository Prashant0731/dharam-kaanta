#!/usr/bin/env python3
"""
Test runner script for Dharam Kaanta Selenium tests
Usage:
    python run_tests.py                    # Run all tests
    python run_tests.py --headed           # Run with browser visible
    python run_tests.py --url <url>        # Test against specific URL
    python run_tests.py --mark mobile      # Run only mobile tests
"""
import argparse
import os
import sys
import subprocess


def run_tests(args):
    """Run pytest with given arguments"""
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    
    # Install requirements if needed
    if args.install_deps:
        print("Installing test dependencies...")
        subprocess.run([sys.executable, "-m", "pip", "install", "-r", "requirements.txt"], check=True)
    
    # Build pytest command
    cmd = [sys.executable, "-m", "pytest", "test_dharam_kaanta.py"]
    
    if args.verbose:
        cmd.append("-v")
    
    if args.headed:
        os.environ["HEADLESS"] = "false"
    else:
        os.environ["HEADLESS"] = "true"
    
    if args.url:
        os.environ["TEST_BASE_URL"] = args.url
        cmd.extend(["-k", "not Performance"])  # Skip performance tests for custom URLs
    
    if args.mark:
        cmd.extend(["-m", args.mark])
    
    if args.html_report:
        cmd.extend(["--html=test_results/report.html", "--self-contained-html"])
    
    if args.parallel:
        cmd.extend(["-n", "auto"])
    
    if args.tb_short:
        cmd.append("--tb=short")
    
    print(f"Running: {' '.join(cmd)}")
    print(f"BASE_URL: {os.environ.get('TEST_BASE_URL', 'https://prashant0731.github.io/dharam-kaanta/')}")
    print(f"HEADLESS: {os.environ.get('HEADLESS', 'true')}")
    print("-" * 60)
    
    result = subprocess.run(cmd)
    return result.returncode


def main():
    parser = argparse.ArgumentParser(description="Run Dharam Kaanta Selenium tests")
    parser.add_argument("--headed", action="store_true", help="Run with browser visible")
    parser.add_argument("--url", help="Base URL to test against")
    parser.add_argument("--mark", help="Run tests with specific mark (e.g., mobile, slow)")
    parser.add_argument("--verbose", "-v", action="store_true", help="Verbose output")
    parser.add_argument("--html-report", action="store_true", help="Generate HTML report")
    parser.add_argument("--parallel", "-p", action="store_true", help="Run tests in parallel")
    parser.add_argument("--tb-short", action="store_true", help="Short traceback format")
    parser.add_argument("--install-deps", action="store_true", help="Install dependencies first")
    
    args = parser.parse_args()
    
    return run_tests(args)


if __name__ == "__main__":
    sys.exit(main())