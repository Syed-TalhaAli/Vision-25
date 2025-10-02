const slider = document.getElementById("bannerSlider");
const slides = slider.querySelectorAll("img");
const totalSlides = slides.length;
const n_prev = document.querySelector(".n-prev");
const n_next = document.querySelector(".n-next");
let currentSlide = 0;

n_next.addEventListener("click", nextSlide);
n_prev.addEventListener("click", prevSlide);

function showSlide(index) {
  slider.style.transform = `translateX(-${index * 100}%)`;
}

function nextSlide() {
  currentSlide = (currentSlide + 1) % totalSlides;
  showSlide(currentSlide);
}

function prevSlide() {
  currentSlide = (currentSlide - 1 + totalSlides) % totalSlides;
  showSlide(currentSlide);
}

setInterval(nextSlide, 4000);

// collection wrappper
const collectionOpen = document.getElementById("col-type");
console.log(collectionOpen);

const collectionWrapper = document.querySelector(".collection_wrapper");
const collectionClose = document.querySelector(".closeCol");
const categoryImg = document.querySelector(".category_img");

collectionOpen.addEventListener("click", () => {
  collectionWrapper.classList.add("colActive");
});

collectionClose.addEventListener("click", () => {
  collectionWrapper.classList.remove("colActive");
});

const items = document.querySelectorAll(".collection_card1 li");
const title = document.querySelector(".collection_card2 h2");
const productImage = document.getElementById("product-image");
const collection_card2 = document.querySelector(".collection_card2");

const images = {
  earrings: "asset/images/category/p1.jpg",
  rings: "asset/images/category/p3.webp",
  necklaces: "asset/images/category/p4.webp",
  bracelets: "asset/images/category/p5.webp",
};

items.forEach((item) => {
  item.addEventListener("click", () => {
    const type = item.getAttribute("data-type");

    if (type === "earrings") {
      categoryImg.src = "asset/images/category/p8.webp";
    } else if (type === "rings") {
      categoryImg.src = "asset/images/category/p6.webp";
    } else if (type === "necklaces") {
      categoryImg.src = "asset/images/category/p2.webp";
    } else {
      categoryImg.src = "asset/images/category/p7.jpg";
    }

    collection_card2.classList.remove("smoothActive");
    setTimeout(() => {
      title.textContent = type.charAt(0).toUpperCase() + type.slice(1);
      productImage.src = images[type];
      collection_card2.classList.add("smoothActive");
    }, 10);
  });
});

// cursor
const wrapper = document.querySelector(".wrapper");
const cursor = document.querySelector(".cursor");

let mouseX = 0;
let mouseY = 0;

let currentX = 0;
let currentY = 0;

wrapper.addEventListener("mousemove", (e) => {
    const rect = wrapper.getBoundingClientRect();
    mouseX = e.clientX - rect.left;
    mouseY = e.clientY - rect.top;
});

function animate() {
    currentX += (mouseX - currentX) * 0.2;
    currentY += (mouseY - currentY) * 0.2;

    cursor.style.left = currentX + "px";
    cursor.style.top = currentY + "px";

    requestAnimationFrame(animate);
}

animate();

// cursor end

// fetch data from server

// feature product fetch From DB
const BASE_API_URL_SPECIAL = "http://127.0.0.1:8000/api";
let featureProductsArray = [];
const featureProductsElem = document.querySelector(".feature_products");

async function getFeatureProducts() {
    try {

        const response = await fetch(`${BASE_API_URL_SPECIAL}/featureProducts`);

        if (!response.ok) {
            throw new Error("Response Is Not ok");
        }

        const data = await response.json();

        return data;

    } catch (e) {
        console.error("Can't fetch data!");
    }
}

async function initializeApp() {
    try {

        showLoader();
        const products = await getFeatureProducts();
        featureProductsArray = products;

        hideLoader();
        displayFeatureProduct(products);
    } catch (e) {
        hideLoader();
        showError("Failed to load feature products. Please try again.");
    }
}

function showLoader() {
    featureProductsElem.innerHTML = `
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
            <p style="margin-top: 20px; color: #666;">Loading special products...</p>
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
    featureProductsElem.innerHTML = `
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

function displayFeatureProduct(products) {
    if (!products || !Array.isArray(products)) {
        showError("Invalid product data received");
        return;
    }

    if (products.length === 0) {
        featureProductsElem.innerHTML = `
            <div style="text-align: center; padding: 40px; color: #a87735;">
                <h2> No special products found</h2>
                <p>Check back later for new products!</p>
            </div>
        `;
    }

    featureProductsElem.innerHTML = "";

    products.forEach((product) => {
        if (!product || !product.id) {
            console.warn("Invalid product data:", product);
            return;
        }

        const productCard = createProductCard(product);
        featureProductsElem.appendChild(productCard);
    });
}

function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';

    const imageUrl = product.image || 'https://via.placeholder.com/200x200?text=No+Image';
    const productName = product.name || 'Unnamed Product';
    const productPrice = product.price ? `$${parseFloat(product.price).toFixed(2)}` : 'Price not available';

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
              <div class="cart-button" onClick='addToCart(${product.id})'>
                <i class="fa-solid fa-cart-plus"></i>
              </div>
              </div>
            </div>
        </div>
    `;

    return card;
}

function addToCart(productId) {
    if (!productId) {
        console.error("Invalid product ID");
        alert("Error: Invalid product");
        return;
    }

    const button = event.target.closest('.cart-button');

    const cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];

    if (button) {

        if (cartItems.find(item => item.id === productId)) {
            alert("This item is already in your cart.");
            return;
        }

        const originalText = button ? button.innerHTML : "";

        if (button) button.innerHTML = '<i class="fa-solid fa-check"></i>';

        saveCartItems(productId, featureProductsArray);

        setTimeout(() => {
            if (button) {
                button.innerHTML = originalText;
                button.style.backgroundColor = '';
                button.disabled = false;
            }
            
        }, 2000);
    }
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