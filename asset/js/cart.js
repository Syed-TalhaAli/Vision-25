const cartContainer = document.getElementById('cartRenders');
const totalElement = document.getElementById('total');
let cartItemsFromStorage = JSON.parse(localStorage.getItem('cartItems')) || [];

function initializeQuantities() {
    let needsUpdate = false;
    cartItemsFromStorage.forEach(item => {
        if (!item.quantity || item.quantity < 1) {
            item.quantity = 1;
            needsUpdate = true;
        }
    });
    
    if (needsUpdate) {
        saveToLocalStorage();
    }
}

function renderCartItems() {
    initializeQuantities();
    
    cartContainer.innerHTML = '';

    if (cartItemsFromStorage.length === 0) {
        cartContainer.innerHTML = '<div class="empty-cart">Your cart is empty</div>';
        document.querySelector(".cart-pg").style.height = "auto";
        updateTotal();
        return;
    }

    cartItemsFromStorage.forEach((item, index) => {
        const itemElement = document.createElement('div');
        itemElement.classList.add('cart-item');
        itemElement.innerHTML = `
                    <img src="${item.image}" alt="${item.name}">
                    <div class="item-info">
                        <h3>${item.name}</h3>
                        <p>$${item.price}</p>
                    </div>
                    <div class="quantity">
                        <button class="dec" data-index="${index}">-</button>
                        <input type="number" value="${item.quantity}" min="1" data-index="${index}">
                        <button class="inc" data-index="${index}">+</button>
                    </div>
                    <button class="remove-btn" data-index="${index}">Delete</button>
                `;
        cartContainer.appendChild(itemElement);
    });

    addEventListeners();
    updateTotal();
}

function addEventListeners() {
    document.querySelectorAll('.dec').forEach(button => {
        button.addEventListener('click', (e) => {
            const index = parseInt(e.target.dataset.index);
            if (cartItemsFromStorage[index].quantity > 1) {
                cartItemsFromStorage[index].quantity--;
                saveToLocalStorage();
                renderCartItems();
            }
        });
    });

    document.querySelectorAll('.inc').forEach(button => {
        button.addEventListener('click', (e) => {
            const index = parseInt(e.target.dataset.index);
            cartItemsFromStorage[index].quantity++;
            saveToLocalStorage();
            renderCartItems();
        });
    });

    document.querySelectorAll('.quantity input').forEach(input => {
        input.addEventListener('change', (e) => {
            const index = parseInt(e.target.dataset.index);
            const newQuantity = parseInt(e.target.value);
            if (newQuantity >= 1) {
                cartItemsFromStorage[index].quantity = newQuantity;
                saveToLocalStorage();
                updateTotal();
            } else {
                e.target.value = cartItemsFromStorage[index].quantity;
            }
        });
    });

    document.querySelectorAll('.remove-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const userToConfirm = confirm("Are you sure you want to remove this item?");

            if (userToConfirm) {
                const index = parseInt(e.target.dataset.index);
                cartItemsFromStorage.splice(index, 1);
                saveToLocalStorage();
                renderCartItems();
            }
        });
    });
}

function updateTotal() {
    let total = 0;
    cartItemsFromStorage.forEach(item => {
        const quantity = item.quantity || 1;
        total += item.price * quantity;
    });

    totalElement.innerText = `Total: $${total.toFixed(2)}`;
}

function saveToLocalStorage() {
    localStorage.setItem('cartItems', JSON.stringify(cartItemsFromStorage));
}

document.querySelector('.checkout').addEventListener('click', () => {
    if (cartItemsFromStorage.length === 0) {
        alert('Your cart is empty!');
        return;
    }

    alert(`Proceeding to checkout with total: $${cartItemsFromStorage.reduce((total, item) => total + (item.price * (item.quantity || 1)), 0).toFixed(2)}`);

    setTimeout(() => {
        window.location.href = "checkout.html";    
    }, 1500);
});

renderCartItems();