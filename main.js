

    const API_URL = "https://68f8b266deff18f212b72478.mockapi.io/api/products";


    let products = [];
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    let favorites = JSON.parse(localStorage.getItem("favorites")) || [];


    const productsEl = document.getElementById("products");
    const cartModal = document.getElementById("cartModal");
    const cartBackdrop = document.getElementById("cartBackdrop");
    const openCartBtn = document.getElementById("openCartBtn");
    const closeCart = document.getElementById("closeCart");
    const cartItemsEl = document.getElementById("cartItems");
    const cartCountEl = document.getElementById("cartCount");
    const clearCartBtn = document.getElementById("clearCart");
    const checkoutBtn = document.getElementById("checkoutBtn");

    const favModal = document.getElementById("favModal");
    const favBackdrop = document.getElementById("favBackdrop");
    const openFavBtn = document.getElementById("openFavBtn");
    const closeFav = document.getElementById("closeFav");
    const favItemsEl = document.getElementById("favItems");
    const favCountEl = document.getElementById("favCount");

    const searchInput = document.getElementById("searchInput");

   
    const formatPrice = n => (Number(n) || 0).toLocaleString() + " so'm";
    const save = () => {
      localStorage.setItem("cart", JSON.stringify(cart));
      localStorage.setItem("favorites", JSON.stringify(favorites));
    };


    async function loadProducts() {
      try {
        const res = await fetch(API_URL);
        if (!res.ok) throw new Error("API response not OK: " + res.status);
        const data = await res.json();

        products = data.map(d => ({
          id: d.id,
          title: d.title || d.name || d.product || "No title",
          price: Number(d.price) || Number(d.cost) || 0,
          img: d.img || d.image || d.photo || "https://via.placeholder.com/400x300?text=Product",
          category: d.category || d.type || ""
        }));
      } catch (err) {
        console.error("API error, falling back to empty list or sample. Error:", err);

        products = [
          { id: "s1", title: "Sample A", price: 1200000, img: "https://via.placeholder.com/400x300?text=Sample+A", category: "" },
          { id: "s2", title: "Sample B", price: 850000, img: "https://via.placeholder.com/400x300?text=Sample+B", category: "" }
        ];
      }
      renderProducts(products);
      updateCounters();
    }


    function renderProducts(list) {
      productsEl.innerHTML = "";
      if (!list || !list.length) {
        productsEl.innerHTML = '<div class="col-span-3 text-center py-8 text-gray-500">Mahsulotlar topilmadi</div>';
        return;
      }

      list.forEach(p => {
        const liked = favorites.some(f => String(f.id) === String(p.id));
        const inCart = cart.some(c => String(c.id) === String(p.id));

        const card = document.createElement("div");
        card.className = "bg-white rounded-lg shadow p-3 flex flex-col";
        card.innerHTML = `
          <img src="${p.img}" class="w-full h-44 object-cover rounded mb-3" alt="${escapeHtml(p.title)}">
          <div class="flex-1">
            <h3 class="font-medium text-sm mb-1">${escapeHtml(p.title)}</h3>
            <div class="text-blue-600 font-semibold mb-3">${formatPrice(p.price)}</div>
          </div>
          <div class="flex items-center gap-2">
            <button class="addBtn flex-1 bg-blue-600 text-white py-2 rounded hover:bg-blue-700" data-id="${p.id}">
              <i class="fa-solid fa-cart-plus mr-2"></i>${inCart ? "Qo'shilgan" : "Savatga"}
            </button>
            <button class="likeBtn w-10 h-10 rounded flex items-center justify-center border hover:bg-gray-100" data-id="${p.id}" aria-label="like">
              <i class="${liked ? 'fa-solid text-red-500' : 'fa-regular'} fa-heart text-xl"></i>
            </button>
          </div>
        `;
        productsEl.appendChild(card);
      });


      document.querySelectorAll(".addBtn").forEach(btn => {
        btn.onclick = () => {
          const id = btn.dataset.id;
          const prod = products.find(x => String(x.id) === String(id));
          if (!prod) return;
          const exists = cart.find(c => String(c.id) === String(id));
          if (exists) {
            exists.count = (exists.count || 1) + 1;
            exists.userPrice = exists.price * exists.count;
          } else {
            cart.push({...prod, count: 1, userPrice: prod.price});
          }
          save();
          updateCounters();
          renderProducts(products); 
        };
      });

      document.querySelectorAll(".likeBtn").forEach(btn => {
        btn.onclick = () => {
          const id = btn.dataset.id;
          const prod = products.find(x => String(x.id) === String(id));
          if (!prod) return;
          const idx = favorites.findIndex(f => String(f.id) === String(id));
          if (idx >= 0) favorites.splice(idx, 1);
          else favorites.push(prod);
          save();
          updateCounters();
          renderProducts(products);
        };
      });
    }


    function renderCart() {
      cartItemsEl.innerHTML = "";
      if (cart.length === 0) {
        cartItemsEl.innerHTML = '<div class="text-gray-500 p-4">Savatcha bo\'sh</div>';
        return;
      }
      cart.forEach(item => {
        const row = document.createElement("div");
        row.className = "flex items-center gap-3";
        row.innerHTML = `
          <img src="${item.img}" class="w-16 h-16 object-cover rounded" alt="${escapeHtml(item.title)}">
          <div class="flex-1">
            <div class="font-medium">${escapeHtml(item.title)}</div>
            <div class="text-sm text-gray-500">${formatPrice(item.userPrice || item.price)}</div>
          </div>
          <div class="flex items-center gap-2">
            <button class="px-2 py-1 bg-gray-100 rounded decBtn" data-id="${item.id}">-</button>
            <div class="px-2">${item.count || 1}</div>
            <button class="px-2 py-1 bg-gray-100 rounded incBtn" data-id="${item.id}">+</button>
            <button class="ml-2 text-red-500 delBtn" data-id="${item.id}">O'chirish</button>
          </div>
        `;
        cartItemsEl.appendChild(row);
      });


      document.querySelectorAll(".incBtn").forEach(b => {
        b.onclick = () => {
          const id = b.dataset.id;
          cart = cart.map(it => it.id == id ? ({...it, count: (it.count||1)+1, userPrice: it.price * ((it.count||1)+1)}) : it);
          save(); renderCart(); updateCounters(); renderProducts(products);
        };
      });
      document.querySelectorAll(".decBtn").forEach(b => {
        b.onclick = () => {
          const id = b.dataset.id;
          cart = cart.map(it => {
            if (it.id == id) {
              const newCount = (it.count||1)-1;
              if (newCount <= 0) return null;
              return {...it, count: newCount, userPrice: it.price * newCount};
            }
            return it;
          }).filter(Boolean);
          save(); renderCart(); updateCounters(); renderProducts(products);
        };
      });
      document.querySelectorAll(".delBtn").forEach(b => {
        b.onclick = () => {
          const id = b.dataset.id;
          cart = cart.filter(it => String(it.id) !== String(id));
          save(); renderCart(); updateCounters(); renderProducts(products);
        };
      });
    }


    function renderFavorites() {
      favItemsEl.innerHTML = "";
      if (favorites.length === 0) {
        favItemsEl.innerHTML = '<div class="text-gray-500 p-4">Hali biror narsa yoqtirilmagan</div>';
        return;
      }
      favorites.forEach(item => {
        const row = document.createElement("div");
        row.className = "flex items-center gap-3";
        row.innerHTML = `
          <img src="${item.img}" class="w-16 h-16 object-cover rounded" alt="${escapeHtml(item.title)}">
          <div class="flex-1">
            <div class="font-medium">${escapeHtml(item.title)}</div>
            <div class="text-sm text-gray-500">${formatPrice(item.price)}</div>
          </div>
          <div class="flex items-center gap-2">
            <button class="addFavToCart px-2 py-1 bg-blue-600 text-white rounded" data-id="${item.id}">Savatga</button>
            <button class="ml-2 text-red-500 delFav" data-id="${item.id}">O'chirish</button>
          </div>
        `;
        favItemsEl.appendChild(row);
      });

      document.querySelectorAll(".addFavToCart").forEach(b => {
        b.onclick = () => {
          const id = b.dataset.id;
          const prod = favorites.find(f => String(f.id) === String(id));
          if (!prod) return;
          const exist = cart.find(c => String(c.id) === String(id));
          if (exist) { exist.count = (exist.count||1)+1; exist.userPrice = exist.price * exist.count; }
          else cart.push({...prod, count:1, userPrice: prod.price});
          save(); renderCart(); updateCounters(); renderProducts(products);
        };
      });

      document.querySelectorAll(".delFav").forEach(b => {
        b.onclick = () => {
          const id = b.dataset.id;
          favorites = favorites.filter(f => String(f.id) !== String(id));
          save(); renderFavorites(); updateCounters(); renderProducts(products);
        };
      });
    }


    function updateCounters() {
      const cartCount = cart.reduce((s, i) => s + (i.count || 1), 0);
      cartCountEl.textContent = cartCount;
      favCountEl.textContent = favorites.length;
    }


    openCartBtn.onclick = () => { cartModal.classList.remove("hidden"); renderCart(); };
    closeCart.onclick = () => cartModal.classList.add("hidden");
    cartBackdrop.onclick = () => cartModal.classList.add("hidden");

    openFavBtn.onclick = () => { favModal.classList.remove("hidden"); renderFavorites(); };
    closeFav.onclick = () => favModal.classList.add("hidden");
    favBackdrop.onclick = () => favModal.classList.add("hidden");

    clearCartBtn.onclick = () => { cart = []; save(); renderCart(); updateCounters(); renderProducts(products); };
    checkoutBtn.onclick = () => { alert("Demo checkout. Jami: " + cart.reduce((s,i)=> s + (i.userPrice||i.price*(i.count||1)),0).toLocaleString() + " so'm"); };


    searchInput.addEventListener("input", () => {
      const q = searchInput.value.trim().toLowerCase();
      const filtered = products.filter(p => p.title.toLowerCase().includes(q));
      renderProducts(filtered);
    });


    function escapeHtml(text) {
      return String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
    }


    loadProducts();
