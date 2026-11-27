class ShopMenu {
    constructor({ onComplete }) {
        this.onComplete = onComplete;

        this.pizzaPrices = {
            s002: 100,
            v001: 120,
            f001: 150,
        };

        this.itemPrices = {
            item_recoverHp: 25,
            item_recoverStatus: 20,
        };
    }

    createElement() {
        this.element = document.createElement("div");
        this.element.classList.add("ShopMenu");
        this.element.classList.add("overlayMenu");

        this.element.innerHTML = `
            <h2>Pizza Shop</h2>
            <div class="ShopBalance"></div>
        `;

        this.titleElement = this.element.querySelector("h2");
        this.balanceElement = this.element.querySelector(".ShopBalance");

        this.updateBalance();
    }

    updateBalance() {
        this.balanceElement.innerText = `Your Coins: ${window.playerState.coins}`;
    }

    showOptions(options) {
        if (this.keyboardMenu) {
            this.keyboardMenu.end();
        }

        this.keyboardMenu = new KeyboardMenu({
            descriptionContainer: document.querySelector(".game-container")
        });

        this.keyboardMenu.init(this.element);
        this.keyboardMenu.setOptions(options);
    }

    showMainMenu() {
        this.titleElement.innerText = "Pizza Shop";
        this.updateBalance();

        this.showOptions([
            {
                label: "Buy Pizzas",
                description: "Purchase new pizzas for your collection.",
                handler: () => this.showPizzaMenu()
            },
            {
                label: "Buy Items",
                description: "Purchase useful items for battles.",
                handler: () => this.showItemMenu()
            },
            
            {
                label: "Leave",
                description: "Come back anytime!",
                handler: () => this.close()
            }
        ]);
    }

    showPizzaMenu() {
        this.titleElement.innerText = "Pizza Selection";
        this.updateBalance();

        const options = Object.entries(this.pizzaPrices).map(([id,price]) => {
            const pizza = Pizzas[id];
            const owned = Object.values(window.playerState.pizzas).some(
                p => p.pizzaId === id
            );

            const canAfford = window.playerState.coins >= price;

            return {
                label: pizza.name,
                description: owned
                    ? "You already own this pizza."
                    : `Purchase ${pizza.name} for ${price} coins.`,
                disabled: owned || !canAfford,
                right: () => owned ? "Owned" : `${price} Coins`,

                handler: () => {
                    this.buyPizza(id, price);
                }
            };
        });

        options.push({
            label: "Back",
            description: "Return to the main shop menu.",
            handler: () => this.showMainMenu()
        });

        this.showOptions(options);
    }

    showItemMenu() {
        this.titleElement.innerText = "Item Selection";
        this.updateBalance();
        const options = Object.entries(this.itemPrices).map(([id, price]) => {
            const item = Actions[id];

            return {
                label: item.name,
                description: `${item.description || "Restores 10 HP."} Price: ${price} coins.`,
                disabled: window.playerState.coins < price,
                right: () => `${price} Coins`,

                handler: () => {
                    this.buyItem(id, price);
                }
            };
        });

        options.push({
            label: "Back",
            description: "Return to the main shop menu.",
            handler: () => this.showMainMenu()
        });

        this.showOptions(options);
    }

    buyPizza(pizzaId, price) {
        if (window.playerState.coins < price) return;

        window.playerState.coins -= price;
        window.playerState.addPizza(pizzaId);

        utils.emitEvent("PlayerStateUpdated");

        this.showPizzaMenu();
    }

    buyItem(itemId, price) {
        if (window.playerState.coins < price) return;

        window.playerState.coins -= price;

        window.playerState.items.push({
            actionId: itemId,
            instanceId: `item_${Date.now()}_${Math.floor(Math.random() * 99999)}`
        });

        utils.emitEvent("PlayerStateUpdated");

        this.showItemMenu()
    }

    close() {
        if (this.keyboardMenu) {
            this.keyboardMenu.end();
        }

        this.element.remove();
        this.onComplete();
    } 

    init(container) {
        this.createElement();
        container.appendChild(this.element);
        this.showMainMenu();
    }
}