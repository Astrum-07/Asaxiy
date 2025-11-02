let cards = document.querySelector(".cards");
let shop = document.getElementById("shop");
let count = document.querySelector(".counter");



const getData = async (url) => {
  const res = await (await fetch(url)).json();
  return res;
};

function counterFunc(shop_data) {
  count.textContent = shop_data.length;
}

getData("https://68f8b266deff18f212b72478.mockapi.io/api/products").then(
  (data) => addUIData(data)
);
let shop_data = JSON.parse(localStorage.getItem("shop")) || [];

counterFunc(shop_data);

function addUIData(data) {
  data.forEach((element) => {
    const div = document.createElement("div");
    div.classList.add("card");
    div.innerHTML = `
             <div class="card_img">
            <img
              src=${element.img}
              alt=""
            />
          </div>
          <div class="card_title">
            <h2>
              ${element.title.slice(0, 50)} ....
            </h2>
            <p class="price">${element.price.toLocaleString()}</p>

            <p><span>${
              element.rate
            }</span> <i class="fa-regular fa-star"></i></p>
          </div>
          <button class="btn" id=${element.id}>Savatga</button>
    
    `;

    cards.append(div);
  });

  let btns = document.querySelectorAll(".btn");

  btns.forEach((button) => {
    button.addEventListener("click", (e) => {
      //   console.log(e.target.id);
      let findData = data.find((value) => value.id === +e.target.id);

      if (shop_data.find((value) => value.id === +e.target.id)) {
        shop_data = shop_data.map((item) => {
          if (item.id === +e.target.id) {
            console.log("ok");
            return {
              ...item,
              count: (item.count += 1),
              userPrice: item.price * item.count,
            };
          }
          return item;
        });
        localStorage.setItem("shop", JSON.stringify(shop_data));
        return;
      }
      shop_data = [
        ...shop_data,
        { ...findData, count: 1, userPrice: findData.price },
      ];
      counterFunc(shop_data);
      localStorage.setItem("shop", JSON.stringify(shop_data));
    });
  });
}

function addUIShop(data) {
  shop.innerHTML = "";
  data.forEach((value) => {
    const div = document.createElement("div");
    div.innerHTML = `
            <div
                class="rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800 md:p-6"
              >
                <div
                  class="space-y-4 md:flex md:items-center md:justify-between md:gap-6 md:space-y-0"
                >
                    <img
                      class="h-20 w-20"
                      src=${value.img}
                      alt="imac image"
                    />
                   

                  <label for="counter-input" class="sr-only"
                    >Choose quantity:</label
                  >
                  <div
                    class="flex items-center justify-between md:order-3 md:justify-end"
                  >
                    <div class="flex items-center">
                      <button
                        type="button"
                        id="decrement-button"
                        class="text-white inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-gray-300 bg-gray-100 hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-100 dark:border-gray-600 dark:bg-gray-700 dark:hover:bg-gray-600 dark:focus:ring-gray-700"
                      >
                        -
                      </button>
                     <span class="text-white mx-2 block">${value.count}</span>
                      <button
                        type="button"
                        id="increment-button"
                        class="text-white inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-gray-300 bg-gray-100 hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-100 dark:border-gray-600 dark:bg-gray-700 dark:hover:bg-gray-600 dark:focus:ring-gray-700"
                      >
                      +
                      </button>
                    </div>
                    <div class="text-end md:order-4 md:w-32">
                      <p
                        class="text-base font-bold text-gray-900 dark:text-white"
                      >
                      ${value.userPrice.toLocaleString()} so'm
                      </p>
                    </div>
                  </div>

                  <div
                    class="w-full min-w-0 flex-1 space-y-4 md:order-2 md:max-w-md"
                  >
                    <span
                    class="text-white"
                      >${value.title}
                    >

                    <div class="flex items-center gap-4">

                      <button
                        type="button"
                        id=${value.id}
                        class="delete inline-flex items-center text-sm font-medium text-red-600 hover:underline dark:text-red-500"
                      >
                        Remove
                      </button>
                    </div>
                  </span>
                </div>
              </div>
         
         `;
    shop.append(div);
  });

  let buttons = document.querySelectorAll(".delete");
  buttons.forEach((button) => {
    button.addEventListener("click", (e) => {
      deleteShopData(e.target.id);
    });
  });
}

addUIShop(shop_data);

function deleteShopData(id) {
  shop_data = shop_data.filter((value) => value.id !== +id);
  counterFunc(shop_data);

  localStorage.setItem("shop", JSON.stringify(shop_data));

  addUIShop(shop_data);
}



/*
 shopga add
 increment 
 decrement
 totalPrice
 like

*/ 