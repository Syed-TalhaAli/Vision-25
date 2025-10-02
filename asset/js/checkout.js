const API_ENDPOINT = "http://127.0.0.1:8000/api";
let cartItems = [];
const storedItems = localStorage.getItem('cartItems');
const currentUserLoginDetails = JSON.parse(localStorage.getItem("userDetails")) || {};

if (storedItems) {
    try {
        cartItems = JSON.parse(storedItems);
        console.warn(cartItems);
    } catch (error) {
        console.error('Error parsing cart items:', error);
        cartItems = [];
    }
}

const patterns = {
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    phone: /^[\+]?[0-9\s\-\(\)]{10,}$/,
    cardNumber: /^[0-9\s]{13,19}$/,
    cvv: /^[0-9]{3,4}$/,
    expiryDate: /^(0[1-9]|1[0-2])\/([0-9]{2})$/,
};

async function init() {
    if (!currentUserLoginDetails || !currentUserLoginDetails.id) {
        alert('Please login to continue with checkout');
        window.location.href = 'login.html';
        return;
    }

    renderOrderItems();
    calculateTotals();
    setupEventListeners();
}

function renderOrderItems() {
    const orderItemsContainer = document.getElementById('orderItems');

    if (!orderItemsContainer) {
        console.error('Order items container not found');
        return;
    }

    if (cartItems.length === 0) {
        orderItemsContainer.innerHTML = '<p style="text-align: center; color: #a87735;">No items in cart</p>';
        return;
    }

    orderItemsContainer.innerHTML = cartItems.map(item => `
        <div class="order-item">
            <img src="${item.image || 'default-product.jpg'}" alt="${item.name}">
            <div class="item-details">
                <h4>${item.name}</h4>
                <p>Quantity: ${item.quantity}</p>
                <p>Price: $${item.price}</p>
            </div>
            <div class="item-price">$${(item.price * item.quantity).toFixed(2)}</div>
        </div>
    `).join('');
}

function calculateTotals() {
    const grandTotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const grandTotalElement = document.getElementById('grandTotal');
    if (grandTotalElement) grandTotalElement.textContent = `$${grandTotal.toFixed(2)}`;
}

function setupEventListeners() {
    const paymentMethodRadios = document.querySelectorAll('input[name="paymentMethod"]');

    paymentMethodRadios.forEach(radio => {
        radio.addEventListener('change', handlePaymentMethodChange);
    });

    const checkoutForm = document.getElementById('checkoutForm');
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', handleFormSubmit);
    }

    const cardNumberField = document.getElementById('cardNumber');
    const expiryDateField = document.getElementById('expiryDate');
    const cvvField = document.getElementById('cvv');
    const phoneField = document.getElementById('phone');

    if (cardNumberField) cardNumberField.addEventListener('input', formatCardNumber);
    if (expiryDateField) expiryDateField.addEventListener('input', formatExpiryDate);
    if (cvvField) cvvField.addEventListener('input', formatCVV);
    if (phoneField) phoneField.addEventListener('input', formatPhone);

    document.querySelectorAll('input[required], select[required]').forEach(input => {
        input.addEventListener('blur', () => validateField(input));
        input.addEventListener('input', () => clearFieldError(input));
    });
}

function handlePaymentMethodChange(e) {
    const cardDetails = document.getElementById('cardDetails');
    const isCardPayment = e.target.value === 'card_payment';

    if (cardDetails) {
        if (isCardPayment) {
            cardDetails.classList.add('active');
            cardDetails.style.display = 'block';
            document.querySelectorAll('#cardDetails input').forEach(input => {
                input.setAttribute('required', '');
            });
        } else {
            cardDetails.classList.remove('active');
            cardDetails.style.display = 'none';
            document.querySelectorAll('#cardDetails input').forEach(input => {
                input.removeAttribute('required');
                clearFieldError(input);
            });
        }
    }
}

function validateField(field) {
    const value = field.value.trim();
    const fieldName = field.name || field.id;
    const formGroup = field.closest('.form-group') || field.parentElement;
    let isValid = true;
    let errorMessage = '';

    if (field.hasAttribute('required') && !value) {
        isValid = false;
        errorMessage = 'This field is required';
    }

    if (value && patterns[fieldName] && !patterns[fieldName].test(value)) {
        isValid = false;
        errorMessage = `Please enter a valid ${fieldName}`;
    }

    if (fieldName === 'expiryDate' && value) {
        const [month, year] = value.split('/');
        if (month && year) {
            const currentDate = new Date();
            const currentYear = currentDate.getFullYear() % 100;
            const currentMonth = currentDate.getMonth() + 1;

            if (parseInt(year) < currentYear ||
                (parseInt(year) === currentYear && parseInt(month) < currentMonth)) {
                isValid = false;
                errorMessage = 'Card has expired';
            }
        }
    }

    if (isValid) {
        formGroup.classList.remove('invalid');
        const errorElement = formGroup.querySelector('.error-message');
        if (errorElement) errorElement.remove();
    } else {
        formGroup.classList.add('invalid');
        let errorElement = formGroup.querySelector('.error-message');
        if (!errorElement) {
            errorElement = document.createElement('span');
            errorElement.className = 'error-message';
            errorElement.style.color = '#ff4444';
            errorElement.style.fontSize = '12px';
            formGroup.appendChild(errorElement);
        }
        errorElement.textContent = errorMessage;
    }

    return isValid;
}

function clearFieldError(field) {
    const formGroup = field.closest('.form-group') || field.parentElement;
    formGroup.classList.remove('invalid');
    const errorElement = formGroup.querySelector('.error-message');
    if (errorElement) errorElement.remove();
}

function validateForm() {
    const requiredFields = document.querySelectorAll('input[required], select[required]');
    let isValid = true;

    requiredFields.forEach(field => {
        if (!validateField(field)) {
            isValid = false;
        }
    });

    const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked');
    if (!paymentMethod) {
        isValid = false;
        alert('Please select a payment method');
    }

    return isValid;
}

async function handleFormSubmit(e) {
    e.preventDefault();

    if (!validateForm()) {
        alert('Please fill in all required fields correctly.');
        return;
    }

    if (cartItems.length === 0) {
        alert('Your cart is empty. Please add items before checkout.');
        return;
    }

    const submitBtn = document.getElementById('submitBtn');
    const originalText = submitBtn ? submitBtn.textContent : 'Complete Order';

    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Processing Order...';
    }

    try {
        const { id, name, email } = currentUserLoginDetails;
        const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;
        const grandTotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

        const formData = new FormData(document.getElementById('checkoutForm'));

        let mappedPaymentMethod = paymentMethod;
        if (paymentMethod === 'card_payment') {
            mappedPaymentMethod = 'card_payment';
        }

        const ordersData = {
            userId: id,
            customerName: formData.get('name'),
            customerEmail: formData.get('email'),
            customerPhone: formData.get('phone'),
            address: formData.get('address'),
            city: formData.get('city'),
            paymentMethod: mappedPaymentMethod,
            totalAmount: parseFloat(grandTotal.toFixed(2)),
            items: cartItems.map(item => ({
                productId: item.id,
                productName: item.name,
                quantity: parseInt(item.quantity),
                price: parseFloat(item.price),
                image: item.image || null
            })),
            status: 'pending'
        };

        console.log('Sending order data:', ordersData);

        await placeOrders(ordersData);

    } catch (error) {
        console.error('Order submission error:', error);
        alert('Failed to place order. Please try again.');

        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        }
    }
}

async function placeOrders(ordersData) {
    try {
        const token = localStorage.getItem("authToken");

        if (!token) {
            alert("No auth token found. Please login again.");
            window.location.href = 'login.html';
            return;
        }

        console.log('Making API request to:', `${API_ENDPOINT}/orders/create`);

        const response = await fetch(`${API_ENDPOINT}/orders/create`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(ordersData)
        });

        console.log('Response status:', response.status);

        const responseText = await response.text();
        console.log('Raw response:', responseText);

        let data;
        try {
            data = JSON.parse(responseText);
        } catch (parseError) {
            console.error('JSON parse error:', parseError);
            throw new Error('Invalid response format from server');
        }

        if (!response.ok) {
            console.error('API Error Response:', data);
            throw new Error(data.error || data.message || `HTTP ${response.status}: Failed to place order`);
        }

        console.log("Order placed successfully:", data);
        handleOrderSuccess(data, ordersData);

    } catch (error) {
        console.error("API Error placing order:", error);

        if (error.message.includes('401') || error.message.includes('Token')) {
            alert("Session expired. Please login again.");
            localStorage.removeItem("authToken");
            localStorage.removeItem("userDetails");
            window.location.href = 'login.html';
        } else {
            throw error;
        }
    }
}

function handleOrderSuccess(orderResponse, ordersData) {
    const submitBtn = document.getElementById('submitBtn');

    cartItems = [];
    localStorage.removeItem('cartItems');

    alert(`Order placed successfully!

Order ID: ${orderResponse.orderId || orderResponse.id || 'N/A'}
Payment Method: ${ordersData.paymentMethod}
Total: $${ordersData.totalAmount.toFixed(2)}

You will receive a confirmation email shortly.`);

    const form = document.getElementById('checkoutForm');
    if (form) form.reset();

    if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Complete Order';
    }

    setTimeout(() => {
        window.location.href = 'index.html';
    }, 3000);
}

function formatCardNumber(e) {
    let value = e.target.value.replace(/\s/g, '').replace(/[^0-9]/gi, '');
    let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
    if (formattedValue.length > 23) {
        formattedValue = formattedValue.substring(0, 23);
    }
    e.target.value = formattedValue;
}

function formatExpiryDate(e) {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length >= 2) {
        value = value.substring(0, 2) + '/' + value.substring(2, 4);
    }
    e.target.value = value;
}

function formatCVV(e) {
    let value = e.target.value.replace(/[^0-9]/g, '');
    if (value.length > 4) {
        value = value.substring(0, 4);
    }
    e.target.value = value;
}

function formatPhone(e) {
    let value = e.target.value.replace(/\D/g, '');

    if (value.length > 10) {
        value = value.substring(0, 10);
    }

    if (value.length >= 6) {
        value = value.replace(/(\d{3})(\d{3})(\d{4})/, '($1) $2-$3');
    } else if (value.length >= 3) {
        value = value.replace(/(\d{3})(\d{3})/, '($1) $2');
    }
    e.target.value = value;
}

document.addEventListener('DOMContentLoaded', init);

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}