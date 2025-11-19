import requests
import sys
import json
from datetime import datetime

class QRRetailAPITester:
    def __init__(self, base_url="https://smart-checkout-36.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tokens = {}  # Store tokens for different roles
        self.users = {}   # Store user data for different roles
        self.products = []  # Store created products
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []

    def run_test(self, name, method, endpoint, expected_status, data=None, role=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        if role and role in self.tokens:
            headers['Authorization'] = f'Bearer {self.tokens[role]}'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=10)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    return success, response.json()
                except:
                    return success, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}")
                self.failed_tests.append({
                    "test": name,
                    "expected": expected_status,
                    "actual": response.status_code,
                    "response": response.text[:200]
                })
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.failed_tests.append({
                "test": name,
                "error": str(e)
            })
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        return self.run_test("Root API", "GET", "", 200)

    def test_register_user(self, role, email_suffix=""):
        """Register a user for given role"""
        email = f"test_{role}_{datetime.now().strftime('%H%M%S')}{email_suffix}@example.com"
        user_data = {
            "email": email,
            "name": f"Test {role.title()}",
            "password": "TestPass123!",
            "role": role
        }
        
        success, response = self.run_test(
            f"Register {role.title()}",
            "POST",
            "auth/register",
            200,
            data=user_data
        )
        
        if success and 'access_token' in response:
            self.tokens[role] = response['access_token']
            self.users[role] = response['user']
            return True
        return False

    def test_login_user(self, role):
        """Test login for existing user"""
        if role not in self.users:
            return False
            
        login_data = {
            "email": self.users[role]['email'],
            "password": "TestPass123!"
        }
        
        success, response = self.run_test(
            f"Login {role.title()}",
            "POST", 
            "auth/login",
            200,
            data=login_data
        )
        
        if success and 'access_token' in response:
            self.tokens[role] = response['access_token']
            return True
        return False

    def test_create_product(self):
        """Test product creation (admin only)"""
        product_data = {
            "name": "Test Product",
            "description": "A test product for QR scanning",
            "price": 29.99,
            "stock": 100,
            "image_url": "https://example.com/product.jpg"
        }
        
        success, response = self.run_test(
            "Create Product",
            "POST",
            "products",
            200,
            data=product_data,
            role="admin"
        )
        
        if success and 'id' in response:
            self.products.append(response)
            return response['id']
        return None

    def test_get_products(self):
        """Test getting all products"""
        return self.run_test("Get Products", "GET", "products", 200)

    def test_get_product_by_id(self, product_id):
        """Test getting product by ID"""
        return self.run_test(
            "Get Product by ID",
            "GET",
            f"products/{product_id}",
            200
        )

    def test_get_product_qr(self, product_id):
        """Test getting product QR code"""
        return self.run_test(
            "Get Product QR",
            "GET",
            f"products/{product_id}/qr",
            200
        )

    def test_get_product_by_qr(self, qr_data):
        """Test getting product by QR data"""
        return self.run_test(
            "Get Product by QR",
            "GET",
            f"products/qr/{qr_data}",
            200
        )

    def test_add_to_cart(self, product_id):
        """Test adding product to cart"""
        cart_data = {
            "product_id": product_id,
            "quantity": 2
        }
        
        return self.run_test(
            "Add to Cart",
            "POST",
            "cart/add",
            200,
            data=cart_data,
            role="customer"
        )

    def test_get_cart(self):
        """Test getting cart contents"""
        return self.run_test("Get Cart", "GET", "cart", 200, role="customer")

    def test_checkout(self):
        """Test checkout process"""
        return self.run_test("Checkout", "POST", "checkout", 200, role="customer")

    def test_verify_exit(self, qr_data):
        """Test exit verification (shopkeeper)"""
        verify_data = {"qr_data": qr_data}
        
        return self.run_test(
            "Verify Exit QR",
            "POST",
            "verify-exit",
            200,
            data=verify_data,
            role="shopkeeper"
        )

    def test_get_orders(self, role):
        """Test getting orders"""
        return self.run_test(f"Get Orders ({role})", "GET", "orders", 200, role=role)

    def run_comprehensive_test(self):
        """Run all tests in sequence"""
        print("🚀 Starting QR Retail API Comprehensive Test")
        print("=" * 50)

        # Test root endpoint
        self.test_root_endpoint()

        # Test user registration for all roles
        roles = ["admin", "customer", "shopkeeper"]
        for role in roles:
            if not self.test_register_user(role):
                print(f"❌ Failed to register {role}, stopping tests")
                return False

        # Test product management (admin)
        product_id = self.test_create_product()
        if not product_id:
            print("❌ Failed to create product, stopping tests")
            return False

        # Test product retrieval
        self.test_get_products()
        self.test_get_product_by_id(product_id)
        
        # Test QR functionality
        success, qr_response = self.test_get_product_qr(product_id)
        if success and self.products:
            qr_data = self.products[0]['qr_data']
            self.test_get_product_by_qr(qr_data)

        # Test cart functionality (customer)
        self.test_add_to_cart(product_id)
        self.test_get_cart()

        # Test checkout and get exit QR
        success, checkout_response = self.test_checkout()
        exit_qr_data = None
        if success and 'order_id' in checkout_response:
            # Extract QR data for exit verification
            order_id = checkout_response['order_id']
            # The QR data format is order_id:token, but we need to get it from the response
            # For testing, we'll simulate the QR data format
            print(f"📦 Order created: {order_id}")

        # Test order retrieval
        for role in ["customer", "admin"]:
            self.test_get_orders(role)

        # Print summary
        print("\n" + "=" * 50)
        print(f"📊 Test Summary: {self.tests_passed}/{self.tests_run} passed")
        
        if self.failed_tests:
            print("\n❌ Failed Tests:")
            for test in self.failed_tests:
                print(f"  - {test}")

        return self.tests_passed == self.tests_run

def main():
    tester = QRRetailAPITester()
    success = tester.run_comprehensive_test()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())