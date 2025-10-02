const API_URL = `http://127.0.0.1:8000/api/products`;
const productWrapper = document.querySelector(".gallery_products");
const bxContainer = document.querySelector(".bx-container");
const menuCategories = document.querySelector(".menu");
const category_sidebar = document.querySelector(".category_sidebar");
let allProducts = [];
let allCategories = [];


async function fetchProductsFromDB() {
    try {
        const response = await fetch(API_URL, {
            method: "GET",
            headers: {
                "Content-Type": "application/json"
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const products = await response.json();


        if (!Array.isArray(products)) {
            throw new Error("Invalid data format received from server");
        }

        return products;
    } catch (error) {
        console.error("Error fetching products:", error);
        throw error;
    }
}

async function initializeApp() {
    try {
        showLoader();
        const products = await fetchProductsFromDB();
        allProducts = products;

        allCategories = products.map(product => product.category).filter(Boolean);

        hideLoader();
        displayProducts(products);
    } catch (error) {
        hideLoader();
        showError("Failed to load products. Please try again.");
    }
}

function showLoader() {
    bxContainer.innerHTML = `
        <div class="loader-container" style="
            display: flex; 
            justify-content: center; 
            align-items: center; 
            min-height: 200px;
            flex-direction: column;
        ">
            <div class="loader" style="
                border: 4px solid #f3f3f3;
                border-top: 4px solid #a87735;
                border-radius: 50%;
                width: 40px;
                height: 40px;
                animation: spin 1s linear infinite;
            "></div>
            <p style="margin-top: 20px; color: #666;">Loading products...</p>
            <style>
                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
            </style>
        </div>
    `;
}

function hideLoader() {
    const loaderContainer = document.querySelector(".loader-container");
    if (loaderContainer) {
        loaderContainer.remove();
    }
}

function showError(message) {
    bxContainer.innerHTML = `
        <div class="error-container" style="
            text-align: center; 
            padding: 40px;
            color: #a87735;
        ">
            <h2>Error</h2>
            <p>${message}</p>
            <button onclick="initializeApp()" style="
                padding: 10px 20px;
                background-color: #a87735;
                color: white;
                border: none;
                border-radius: 5px;
                cursor: pointer;
                margin-top: 15px;
            ">Retry</button>
        </div>
    `;
}

function displayProducts(products) {
    if (!products || !Array.isArray(products)) {
        showError("Invalid product data received");
        return;
    }

    if (products.length === 0) {
        bxContainer.innerHTML = `
            <div style="text-align: center; padding: 40px; color: #a87735;">
                <h2> No products found</h2>
                <p>Check back later for new products!</p>
            </div>
        `;
        if (category_sidebar) {
            category_sidebar.innerHTML = "";
        }
        return;
    }

    bxContainer.innerHTML = "";

    if (allCategories.length > 0 && menuCategories.children.length === 0) {
        productWithCategory(allCategories);
    }

    products.forEach(product => {
        if (!product || !product.id) {
            console.warn("Invalid product data:", product);
            return;
        }

        const productCard = createProductCard(product);
        bxContainer.appendChild(productCard);
    });
}

// function createProductCard(product) {
//     const card = document.createElement('div');
//     card.className = 'card';

//     const imageUrl = product.image || 'https://via.placeholder.com/200x200?text=No+Image';
//     const productName = product.name || 'Unnamed Product';
//     const productPrice = product.price ? `$${parseFloat(product.price).toFixed(2)}` : 'Price not available';

//     card.innerHTML = `
//         <div class="imageBx">
//             <img src="${imageUrl}" alt="${productName}" onerror="this.src='https://via.placeholder.com/200x200?text=No+Image'" />
//         </div>
//         <div class="contentBx">
//             <h2>${productName}</h2>
//             <p class="p-p-price">Price: ${productPrice}</p>
//             <button class="addToCartBtn" onclick="addToCart(${product.id})">
//                 Add to cart
//                 <i class="fa-solid fa-cart-shopping"></i>
//             </button>
//         </div>
//     `;

//     return card;
// }

function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';

    const imageUrl = product.image || 'https://via.placeholder.com/200x200?text=No+Image';
    const productName = product.name || 'Unnamed Product';
    const productDescription = product.description || 'No description available';
    const productPrice = product.price ? `$${parseFloat(product.price).toFixed(2)}` : 'Price not available';
    // {/* <p class="product-description">${productDescription}</p> */}
    card.innerHTML = `
        <div class="product-image">
            <img src="${imageUrl}" alt="${productName}" 
                 onerror="this.src='https://via.placeholder.com/200x200?text=No+Image'" />
        </div>
        <div class="product-content">
            <h3 class="product-name">${productName}</h3>
            

            <div class="price-section">
                <div class="price-container">
                    <span class="current-price">${productPrice}</span>
                </div>
                <div class="shop_btn_wrapper">
              <div class="cart-button" onClick='openArrivalProduct(${product.id})'>
                <i class="fa-solid fa-eye" title="view product"></i>
              </div>
              <div class="cart-button" onClick='addToCart(${product.id})'>
                <i class="fa-solid fa-cart-plus"></i>
              </div>
              </div>
            </div>
        </div>
    `;

    return card;
}

function openArrivalProduct(id = null) {
    if (id == null) return;

    const product = allProducts.find((p) => p.id === id);
    console.log(product);

    if (!product) return;

    productWrapper.classList.add("activeGallery");

    productWrapper.innerHTML = `
  <div class="na-op-product-card">
        <div class="na-op-glass-reflection"></div>
        
        <div class="na-op-left-section">
            <div class="na-op-floating-particles">
                <div class="na-op-particle"></div>
                <div class="na-op-particle"></div>
                <div class="na-op-particle"></div>
            </div>
            <div class="na-op-product-image">
                <img src="${product.image}" alt="">
            </div>
        </div>

        <div class="na-op-right-section">
            <div class="na-op-card-header">
                <a href="#" class="na-op-back-btn">BACK TO ALL PRODUCTS</a>
            </div>
            <h1 class="na-op-product-title">${product.name}</h1>
            <div class="na-op-product-price">$${product.price}</div>
            <p class="na-op-product-description">${product.description}</p>
            <div class="na-op-product-actions">
                <button class="na-op-btn btn-primary" onClick='addToCart(${product.id})'>ADD TO CART</button>
            </div>
        </div>

    </div>
    <div class="gallery_controls">
      <button onClick='prevProductSlide(${product.id})'>&#10094;</button>
      <button onClick='nextProductSlide(${product.id})'>&#10095;</button>
    </div
  `;
}

function prevProductSlide(currentId) {
    const currentIndex = allProducts.findIndex((p) => p.id === currentId);
    const prevIndex =
        (currentIndex - 1 + allProducts.length) % allProducts.length;
    openArrivalProduct(allProducts[prevIndex].id);
}

function nextProductSlide(currentId) {
    const currentIndex = allProducts.findIndex((p) => p.id === currentId);
    const nextIndex = (currentIndex + 1) % allProducts.length;
    openArrivalProduct(allProducts[nextIndex].id);
}

productWrapper.addEventListener("click", function (e) {
    if (
        !e.target.closest(".na-op-product-card") &&
        !e.target.closest(".gallery_controls")
    ) {
        productWrapper.classList.remove("activeGallery");
        productWrapper.innerHTML = "";
    }
});

function addToCart(productId) {
    if (!productId) {
        console.error("Invalid product ID");
        alert("Error: Invalid product");
        return;
    }

    const button = event.target.closest('.cart-button');
    const button2 = event.target.closest('.na-op-btn');

    const cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];

    if (button || button2) {
        // Check if product already in cart
        if (cartItems.find(item => item.id === productId)) {
            alert("This item is already in your cart.");
            return;
        }

        // Store original texts
        const originalText = button ? button.innerHTML : "";
        const originalText2 = button2 ? button2.innerHTML : "";

        // Change buttons temporarily
        if (button) button.innerHTML = '<i class="fa-solid fa-check"></i>';
        if (button2) button2.innerHTML = "Added!";

        // Save product
        saveCartItems(productId, allProducts);

        // Reset after 2s
        setTimeout(() => {
            if (button) {
                button.innerHTML = originalText;
                button.style.backgroundColor = '';
                button.disabled = false;
            }
            if (button2) {
                button2.innerHTML = "ADD TO CART"; // always reset to "ADD TO CART"
            }
        }, 2000);
    }
}

function productWithCategory(categories) {
    if (!Array.isArray(categories) || categories.length === 0) return;

    menuCategories.innerHTML = '';

    const allOption = document.createElement("li");
    allOption.textContent = "All Products";
    allOption.classList.add("active");
    menuCategories.appendChild(allOption);

    allOption.addEventListener("click", () => {
        document.querySelectorAll(".menu li").forEach((li) => li.classList.remove("active"));
        allOption.classList.add("active");
        displayProducts(allProducts);
    });

    const uniqueCategoryNames = [...new Set(categories.map(cat =>
        typeof cat === 'string' ? cat : (cat?.name || 'Uncategorized')
    ))];

    uniqueCategoryNames.forEach((category) => {
        const li = document.createElement("li");
        li.textContent = category;
        menuCategories.appendChild(li);

        li.addEventListener("click", () => {
            document.querySelectorAll(".menu li").forEach((li) => li.classList.remove("active"));
            li.classList.add("active");
            filterProductsByCategory(category);
        });
    });
}

function filterProductsByCategory(category) {
    if (!category || !allProducts.length) return;

    const filteredProducts = allProducts.filter(product => {
        const productCategory = typeof product.category === 'string'
            ? product.category
            : product.category?.name;
        return productCategory === category;
    });

    displayProducts(filteredProducts);
}

function saveCartItems(productId, products) {
    const cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];
    const product = products.find(item => item.id === productId);

    if (product) {

        const alreadyInCart = cartItems.find(item => item.id === productId);

        if (alreadyInCart) {
            alert("This item is already in your cart.");
            return;
        }

        cartItems.push(product);
        localStorage.setItem('cartItems', JSON.stringify(cartItems));
        cartCounts();
    }
}

function cartCounts() {
    const cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];
    const itemCount = cartItems.length;
    console.log(`Cart ${itemCount}`);

    const cartCountElement = document.getElementById('countTotalCart');

    if (!cartCountElement) return;

    if (itemCount === 0) {
        cartCountElement.style.display = "none";
    } else {
        cartCountElement.style.display = "grid";
        cartCountElement.textContent = itemCount;
    }
}

cartCounts();

document.addEventListener('DOMContentLoaded', initializeApp);

window.addToCart = addToCart;
window.initializeApp = initializeApp;