// script.js
document.addEventListener('DOMContentLoaded', () => {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    
    // Menu Data with Direct External Image URLs (No Broken Images)
    const menu = {
        combos: [
            { id: 1, name: "Aloo Paratha Combo", desc: "2 Aloo Parathas + Curd + Butter + Pickle + Lassi", price: 199, img: "https://cdn.prod.website-files.com/64931d2aee18510b47f4bb1f/67d9fd7b33788079956669a7_Aloo-Paratha-Recipe-Cover-Image.jpg" },
            { id: 2, name: "Gobi Paratha Combo", desc: "2 Gobi Parathas + Curd + Butter + Pickle + Chaas", price: 219, img: "https://i0.wp.com/curryandvanilla.com/wp-content/uploads/2018/07/gobi-parathaa.png?resize=540%2C405&ssl=1" },
            { id: 3, name: "Paneer Paratha Combo", desc: "2 Paneer Parathas + Curd + Butter + Pickle + Sweet Lassi", price: 249, img: "https://i0.wp.com/cookingfromheart.com/wp-content/uploads/2017/05/Paneer-Paratha-4.jpg?resize=720%2C480&ssl=1" },
            { id: 4, name: "Mix Veg Combo", desc: "1 Aloo + 1 Gobi + Curd + Butter + Pickle + Drink", price: 229, img: "https://lookaside.fbsbx.com/lookaside/crawler/media/?media_id=10230327602799857" }
        ],
        singles: [
            { id: 5, name: "Aloo Paratha", desc: "Spiced potato stuffed paratha", price: 79, img: "https://www.seriouseats.com/thmb/tRWGfWOQV3O7P1YveeDtNRS1JBY=/1500x0/filters:no_upscale():max_bytes(150000):strip_icc()/__opt__aboutcom__coeus__resources__content_migration__serious_eats__seriouseats.com__2021__01__20210106-aloo-parathas-nik-sharma-13-52b77ba4cbad4c4f844f2f88910b2b53.jpg" },
            { id: 6, name: "Gobi Paratha", desc: "Cauliflower stuffed paratha", price: 89, img: "https://www.myweekendkitchen.in/wp-content/uploads/2020/06/gobi_ka_paratha_stuffed_indian_cauliflower_bread_open.jpg" },
            { id: 7, name: "Paneer Paratha", desc: "Cottage cheese stuffed paratha", price: 99, img: "https://yourfoodfantasy.com/wp-content/webpc-passthru.php?src=https://yourfoodfantasy.com/wp-content/uploads/2018/02/Paneer-Paratha-Recipe-Your-Food-Fantasy.jpg&nocache=1" },
            { id: 8, name: "Onion Paratha", desc: "Finely chopped onion stuffed", price: 79, img: "https://veganlovlie.com/wp-content/uploads/spanish_sweet_onions_05_social.jpg" },
            { id: 9, name: "Mix Veg Paratha", desc: "Mixed vegetables stuffed", price: 89, img: "https://www.indianhealthyrecipes.com/wp-content/uploads/2020/01/mix-veg-paratha.jpg" }
        ]
    };

    // Render Menu
    function renderMenu() {
        const combosContainer = document.getElementById('combos');
        const singlesContainer = document.getElementById('singles');

        menu.combos.forEach(item => combosContainer.appendChild(createFoodCard(item)));
        menu.singles.forEach(item => singlesContainer.appendChild(createFoodCard(item)));
    }

    function createFoodCard(item) {
        const card = document.createElement('div');
        card.className = 'food-card';
        card.dataset.id = item.id;

        const cartItem = cart.find(c => c.id === item.id);
        const qty = cartItem ? cartItem.quantity : 0;

        card.innerHTML = `
            <img src="${item.img}" alt="${item.name}" loading="lazy" onerror="this.src='https://i.ytimg.com/vi/G8BSGywfRMs/sddefault.jpg'">
            <div class="food-info">
                <h3>${item.name}</h3>
                <p>${item.desc}</p>
                <div class="price">₹${item.price}</div>
                ${qty > 0 ? 
                    `<div class="quantity-controls">
                        <button class="qty-btn" data-action="dec">-</button>
                        <span>${qty}</span>
                        <button class="qty-btn" data-action="inc">+</button>
                    </div>
                    <button class="add-btn active">Added</button>` :
                    `<button class="add-btn" data-id="${item.id}">Add to Cart</button>`
                }
            </div>
        `;

        card.querySelectorAll('.qty-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const action = e.target.dataset.action;
                updateQuantity(item.id, action === 'inc' ? 1 : -1);
            });
        });

        if (!qty) {
            card.querySelector('.add-btn').addEventListener('click', () => addToCart(item));
        }

        return card;
    }

    // Cart Functions (unchanged)
    function addToCart(item) {
        const existing = cart.find(c => c.id === item.id);
        if (existing) {
            existing.quantity += 1;
        } else {
            cart.push({ ...item, quantity: 1 });
        }
        saveCart();
        updateCartUI();
        renderMenu();
    }

    function updateQuantity(id, change) {
        const item = cart.find(c => c.id === id);
        if (item) {
            item.quantity += change;
            if (item.quantity <= 0) {
                cart.splice(cart.indexOf(item), 1);
            }
        }
        saveCart();
        updateCartUI();
        renderMenu();
    }

    function saveCart() {
        localStorage.setItem('cart', JSON.stringify(cart));
    }

    function updateCartUI() {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

        document.getElementById('cartCount').textContent = totalItems;
        document.getElementById('cartTotal').textContent = totalPrice;
        document.getElementById('modalTotal').textContent = totalPrice;

        const cartButton = document.getElementById('cartButton');
        if (totalItems > 0) {
            cartButton.classList.add('active');
            document.getElementById('checkoutBtn').disabled = false;
        } else {
            cartButton.classList.remove('active');
            document.getElementById('checkoutBtn').disabled = true;
        }

        renderCartItems();
    }

    function renderCartItems() {
        const container = document.getElementById('cartItems');
        container.innerHTML = '';
        if (cart.length === 0) {
            container.innerHTML = '<p>Your cart is empty</p>';
            return;
        }

        cart.forEach(item => {
            const div = document.createElement('div');
            div.className = 'cart-item';
            div.innerHTML = `
                <div>
                    <strong>${item.quantity}x ${item.name}</strong>
                </div>
                <div>₹${item.price * item.quantity}</div>
            `;
            container.appendChild(div);
        });
    }

    // Modals & Order Flow (unchanged)
    const cartModal = document.getElementById('cartModal');
    const checkoutModal = document.getElementById('checkoutModal');
    const paymentModal = document.getElementById('paymentModal');
    const confirmationModal = document.getElementById('confirmationModal');

    document.getElementById('cartButton').addEventListener('click', () => {
        cartModal.style.display = 'block';
        updateCartUI();
    });

    document.getElementById('closeCart').addEventListener('click', () => cartModal.style.display = 'none');
    document.getElementById('closeCheckout').addEventListener('click', () => checkoutModal.style.display = 'none');
    document.getElementById('closePayment').addEventListener('click', () => paymentModal.style.display = 'none');

    document.getElementById('checkoutBtn').addEventListener('click', () => {
        cartModal.style.display = 'none';
        renderOrderSummary();
        checkoutModal.style.display = 'block';
    });

    function renderOrderSummary() {
        const container = document.getElementById('orderItems');
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        container.innerHTML = '';
        cart.forEach(item => {
            const div = document.createElement('div');
            div.className = 'cart-item';
            div.innerHTML = `<strong>${item.quantity}x ${item.name}</strong> <span>₹${item.price * item.quantity}</span>`;
            container.appendChild(div);
        });
        document.getElementById('orderTotal').textContent = total;
    }

    document.getElementById('confirmOrder').addEventListener('click', () => {
        const orderId = 'ORD' + Date.now().toString(36).toUpperCase();
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const order = {
            id: orderId,
            timestamp: new Date().toISOString(),
            items: [...cart],
            total: total,
            startTime: Date.now()
        };
        orders.push(order);
        localStorage.setItem('orders', JSON.stringify(orders));

        document.getElementById('orderIdDisplay').textContent = orderId;
        checkoutModal.style.display = 'none';

        document.getElementById('paymentOrderId').textContent = orderId;
        document.getElementById('paymentAmount').textContent = total;

        const qrDiv = document.getElementById('qrcode');
        qrDiv.innerHTML = '';
        new QRCode(qrDiv, {
            text: `upi://pay?pa=parathaparadise@upi&pn=Paratha%20Paradise&am=${total}&cu=INR&tn=Payment%20for%20Order%20${orderId}`,
            width: 256,
            height: 256,
            colorDark: "#000000",
            colorLight: "#ffffff"
        });

        paymentModal.style.display = 'block';
    });

    document.getElementById('orderConfirmed').addEventListener('click', () => {
        paymentModal.style.display = 'none';
        const lastOrder = orders[orders.length - 1];
        document.getElementById('confirmOrderId').textContent = lastOrder.id;
        confirmationModal.style.display = 'block';

        startTimer(lastOrder.startTime);
    });

    function startTimer(startTime) {
        const timerDisplay = document.getElementById('timerDisplay');
        const duration = 30 * 60 * 1000;

        const interval = setInterval(() => {
            const elapsed = Date.now() - startTime;
            const remaining = duration - elapsed;

            if (remaining <= 0) {
                timerDisplay.textContent = "00:00";
                clearInterval(interval);
                return;
            }

            const minutes = Math.floor(remaining / 60000);
            const seconds = Math.floor((remaining % 60000) / 1000);
            timerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }, 1000);
    }

    document.getElementById('newOrder').addEventListener('click', () => {
        cart.length = 0;
        saveCart();
        updateCartUI();
        confirmationModal.style.display = 'none';
        renderMenu();
    });

    document.getElementById('clearCart').addEventListener('click', () => {
        cart.length = 0;
        saveCart();
        updateCartUI();
        renderMenu();
    });

    // Larger Website QR Code for easy scanning
    new QRCode(document.getElementById("websiteQR"), {
        text: window.location.href,
        width: 200,
        height: 200
    });

    // Close modals on outside click
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
        }
    });

    // Initial render
    renderMenu();
    updateCartUI();
});