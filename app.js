// Occasion-Based Product Recommender - Application Logic

document.addEventListener("DOMContentLoaded", () => {
    // DOM Elements
    const occasionInput = document.getElementById("occasion-input");
    const searchBtn = document.getElementById("search-btn");
    const clearSearchBtn = document.getElementById("clear-search-btn");
    const chipsContainer = document.getElementById("chips-container");
    const productsGrid = document.getElementById("products-grid");
    const loader = document.getElementById("loader");
    const emptyState = document.getElementById("empty-state");
    const emptyTitle = document.getElementById("empty-title");
    const emptyMessage = document.getElementById("empty-message");

    // Modal Elements
    const detailsModal = document.getElementById("details-modal");
    const closeModalBtn = document.getElementById("close-modal-btn");
    const modalProductImg = document.getElementById("modal-product-img");
    const modalProductBrand = document.getElementById("modal-product-brand");
    const modalProductName = document.getElementById("modal-product-name");
    const modalProductCategory = document.getElementById("modal-product-category");
    const modalProductPrice = document.getElementById("modal-product-price");
    const modalProductDiscount = document.getElementById("modal-product-discount");
    const modalProductDescription = document.getElementById("modal-product-description");
    const modalRelevanceScore = document.getElementById("modal-relevance-score");
    const modalOccasionBoost = document.getElementById("modal-occasion-boost");
    const modalScoringMethod = document.getElementById("modal-scoring-method");
    const modalAiReason = document.getElementById("modal-ai-reason");

    // State Variables
    let activeChip = null;

    // Fetch popular occasions from API to build chips
    fetch("/api/occasions")
        .then(res => res.json())
        .then(data => {
            renderChips(data);
        })
        .catch(err => {
            console.error("Error fetching popular occasions:", err);
            const fallbackChips = [
                {"name": "Birthday", "emoji": "🎉", "query": "birthday"},
                {"name": "Wedding", "emoji": "💍", "query": "wedding"},
                {"name": "Diwali", "emoji": "🪔", "query": "diwali"},
                {"name": "Valentine's Day", "emoji": "💖", "query": "valentine"},
                {"name": "Office Party", "emoji": "💼", "query": "office party"},
                {"name": "Self-Care Day", "emoji": "🧘", "query": "self-care"},
            ];
            renderChips(fallbackChips);
        });

    function renderChips(chips) {
        chipsContainer.innerHTML = "";
        chips.forEach(chipData => {
            const chip = document.createElement("button");
            chip.className = "chip";
            chip.innerHTML = `<span>${chipData.emoji}</span> ${chipData.name}`;
            chip.addEventListener("click", () => {
                occasionInput.value = chipData.name;
                clearSearchBtn.classList.remove("hidden");
                
                document.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
                chip.classList.add("active");
                activeChip = chip;
                
                runSearch(chipData.query);
            });
            chipsContainer.appendChild(chip);
        });
    }

    // Search trigger events
    searchBtn.addEventListener("click", () => {
        const query = occasionInput.value.trim();
        if (query) runSearch(query);
    });

    occasionInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            const query = occasionInput.value.trim();
            if (query) runSearch(query);
        }
    });

    // Clear search bar
    occasionInput.addEventListener("input", () => {
        if (occasionInput.value.length > 0) {
            clearSearchBtn.classList.remove("hidden");
        } else {
            clearSearchBtn.classList.add("hidden");
            resetUI();
        }
    });

    clearSearchBtn.addEventListener("click", () => {
        occasionInput.value = "";
        clearSearchBtn.classList.add("hidden");
        document.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
        activeChip = null;
        resetUI();
        occasionInput.focus();
    });

    function resetUI() {
        productsGrid.classList.add("hidden");
        emptyState.classList.remove("hidden");
        emptyTitle.textContent = "Discover the Perfect Gifts";
        emptyMessage.textContent = "Type an occasion above or click one of the popular tags to see intelligent recommendations ranked by AI.";
    }

    // Perform the API search request
    function runSearch(query) {
        emptyState.classList.add("hidden");
        productsGrid.classList.add("hidden");
        loader.classList.remove("hidden");

        const url = `/api/recommend?occasion=${encodeURIComponent(query)}&limit=16`;

        fetch(url)
            .then(res => {
                if (!res.ok) throw new Error("Recommendation request failed.");
                return res.json();
            })
            .then(products => {
                loader.classList.add("hidden");
                if (products && products.length > 0) {
                    renderProducts(products);
                } else {
                    showEmptyResults(query);
                }
            })
            .catch(err => {
                console.error("API error:", err);
                loader.classList.add("hidden");
                showErrorState();
            });
    }

    function showEmptyResults(query) {
        emptyState.classList.remove("hidden");
        emptyTitle.textContent = "No Matches Found";
        emptyMessage.textContent = `We couldn't find items matching "${query}". Try searching for categories like Flowers, Chocolates, Pens, Watches, or Hampers!`;
    }

    function showErrorState() {
        emptyState.classList.remove("hidden");
        emptyTitle.textContent = "Connection Error";
        emptyMessage.textContent = "Could not communicate with the recommendation engine. Make sure the FastAPI server is running.";
    }

    // Render cards to the DOM
    function renderProducts(products) {
        productsGrid.innerHTML = "";
        productsGrid.classList.remove("hidden");

        products.forEach((product, idx) => {
            const card = document.createElement("div");
            card.className = "product-card fade-in";
            card.style.animationDelay = `${idx * 0.05}s`;

            // Setup methodology styling class
            let methodClass = "method-keyword";
            let methodIcon = "🔑";
            if (product.sourceMethod === "Cross-Encoder Re-scoring") {
                methodClass = "method-llm";
                methodIcon = "✨";
            } else if (product.sourceMethod === "Vector Semantic Similarity") {
                methodClass = "method-semantic";
                methodIcon = "🧠";
            }

            const price = parseFloat(product.price);
            const originalPrice = (price * 1.15).toFixed(0);

            const aiReasonSnippet = product.recommendationReason 
                ? `<div class="ai-reason-snippet">"${product.recommendationReason}"</div>`
                : '';

            card.innerHTML = `
                <div class="product-image-container">
                    <img src="${product.mainImage}" alt="${product.name}" onerror="this.src='https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=300&auto=format&fit=crop'">
                    <div class="relevance-score-badge">Relevance: <span>${Math.round(product.relevanceScore * 100)}%</span></div>
                    <div class="methodology-tag ${methodClass}">${methodIcon} ${product.sourceMethod}</div>
                </div>
                <div class="product-info">
                    <span class="product-brand">${product.brand}</span>
                    <h3 class="product-title">${product.name}</h3>
                    <p class="product-desc-snippet">${product.shortDescription || product.description}</p>
                    ${aiReasonSnippet}
                    <div class="product-price-row">
                        <span class="product-price">₹${price}</span>
                        <span class="price-original">₹${originalPrice}</span>
                        <span class="discount-tag">15% OFF</span>
                    </div>
                </div>
            `;

            card.addEventListener("click", () => {
                openProductDetails(product);
            });

            productsGrid.appendChild(card);
        });
    }

    // Modal Control
    function openProductDetails(product) {
        modalProductImg.src = product.mainImage;
        modalProductImg.onerror = function() {
            this.src = 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=500&auto=format&fit=crop';
        };
        modalProductBrand.textContent = product.brand;
        modalProductName.textContent = product.name;
        modalProductCategory.textContent = `Category: ${product.category}`;
        modalProductPrice.textContent = `₹${product.price}`;
        modalProductDiscount.textContent = "15% OFF - Festive Discount";
        modalProductDescription.textContent = product.description || product.shortDescription;
        
        modalRelevanceScore.textContent = `${Math.round(product.relevanceScore * 100)}% Match Score`;
        modalOccasionBoost.textContent = `${product.occasionBoost}x multiplier`;
        
        let methodIcon = "🔑";
        if (product.sourceMethod === "Cross-Encoder Re-scoring") methodIcon = "✨";
        else if (product.sourceMethod === "Vector Semantic Similarity") methodIcon = "🧠";
        
        modalScoringMethod.textContent = `${methodIcon} ${product.sourceMethod}`;
        modalScoringMethod.className = `method-tag methodology-tag ${
            product.sourceMethod === "Cross-Encoder Re-scoring" ? "method-llm" : 
            product.sourceMethod === "Vector Semantic Similarity" ? "method-semantic" : "method-keyword"
        }`;
        
        modalAiReason.textContent = product.recommendationReason || "Matched query tokens against catalog details.";

        detailsModal.classList.remove("hidden");
        document.body.style.overflow = "hidden";
    }

    function closeModal() {
        detailsModal.classList.add("hidden");
        document.body.style.overflow = "";
    }

    closeModalBtn.addEventListener("click", closeModal);
    
    detailsModal.addEventListener("click", (e) => {
        if (e.target === detailsModal) {
            closeModal();
        }
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !detailsModal.classList.contains("hidden")) {
            closeModal();
        }
    });
});
