document.addEventListener('DOMContentLoaded', () => {
    const board = document.getElementById('board');
    const addCardButtons = document.querySelectorAll('.add-card-btn');
    const modal = document.getElementById('saas-modal');
    const closeModalBtn = document.querySelector('.close-btn');
    const saasForm = document.getElementById('saas-form');
    const modalTitle = document.getElementById('modal-title');
    const saasIdInput = document.getElementById('saas-id');
    const saasNameInput = document.getElementById('saas-name');
    const saasCategoryInput = document.getElementById('saas-category');
    const saasCostInput = document.getElementById('saas-cost');
    const saasBillingCycleInput = document.getElementById('saas-billing-cycle');
    const saasDescriptionInput = document.getElementById('saas-description');

    let currentColumnCardsContainer = null;

    // --- Modal Logic ---
    function openModalForAdd(cardsContainer) {
        currentColumnCardsContainer = cardsContainer;
        saasForm.reset();
        modalTitle.innerText = "Add SaaS";
        saasIdInput.value = '';
        modal.style.display = 'block';
    }

    function openModalForEdit(card) {
        modalTitle.innerText = "Edit SaaS";
        saasIdInput.value = card.dataset.id;
        saasNameInput.value = card.dataset.name;
        saasCategoryInput.value = card.dataset.category;
        saasCostInput.value = card.dataset.cost;
        saasBillingCycleInput.value = card.dataset.billingCycle;
        saasDescriptionInput.value = card.querySelector('.description').innerText;
        modal.style.display = 'block';
    }

    function closeModal() {
        modal.style.display = 'none';
        currentColumnCardsContainer = null;
    }

    closeModalBtn.addEventListener('click', closeModal);
    window.addEventListener('click', (e) => {
        if (e.target == modal) {
            closeModal();
        }
    });

    addCardButtons.forEach(button => {
        button.addEventListener('click', () => {
            const cardsContainer = button.parentElement.querySelector('.cards');
            openModalForAdd(cardsContainer);
        });
    });

    saasForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const saasData = {
            id: saasIdInput.value || `saas-${Date.now()}`,
            name: saasNameInput.value,
            category: saasCategoryInput.value,
            cost: saasCostInput.value,
            billingCycle: saasBillingCycleInput.value,
            description: saasDescriptionInput.value
        };

        if (saasIdInput.value) {
            // Editing existing card
            const cardToUpdate = document.querySelector(`[data-id="${saasData.id}"]`);
            if (cardToUpdate) {
                updateCard(cardToUpdate, saasData);
            }
        } else {
            // Adding new card
            const card = createCard(saasData);
            if (currentColumnCardsContainer) {
                currentColumnCardsContainer.appendChild(card);
            }
        }
        closeModal();
    });

    // --- Card Logic ---
    function createCard(data) {
        const card = document.createElement('div');
        card.className = 'card';
        card.draggable = true;
        card.dataset.id = data.id;

        updateCard(card, data); // Use updateCard to set initial content and data attributes

        card.addEventListener('dragstart', () => {
            card.classList.add('dragging');
        });

        card.addEventListener('dragend', () => {
            card.classList.remove('dragging');
        });

        // Attach listeners for edit/delete to the new card
        card.querySelector('.edit-btn').addEventListener('click', () => {
            openModalForEdit(card);
        });

        card.querySelector('.delete-btn').addEventListener('click', () => {
            card.remove();
        });

        return card;
    }

    function updateCard(card, data) {
        card.dataset.name = data.name;
        card.dataset.category = data.category;
        card.dataset.cost = data.cost;
        card.dataset.billingCycle = data.billingCycle;

        card.innerHTML = `
            <h4>${data.name}</h4>
            <p><strong>Category:</strong> ${data.category}</p>
            <p><strong>Cost:</strong> $${data.cost} / ${data.billingCycle}</p>
            <p class="description">${data.description}</p>
            <div class="card-buttons">
                <button class="edit-btn">Edit</button>
                <button class="delete-btn">Delete</button>
            </div>
        `;

        // Re-attach listeners after innerHTML overwrite
        card.querySelector('.edit-btn').addEventListener('click', () => {
            openModalForEdit(card);
        });

        card.querySelector('.delete-btn').addEventListener('click', () => {
            card.remove();
        });
    }

    // --- Drag and Drop Logic ---
    const columns = document.querySelectorAll('.cards');

    columns.forEach(column => {
        column.addEventListener('dragover', e => {
            e.preventDefault();
            const afterElement = getDragAfterElement(column, e.clientY);
            const draggable = document.querySelector('.dragging');
            if (draggable) {
                 if (afterElement == null) {
                    column.appendChild(draggable);
                } else {
                    column.insertBefore(draggable, afterElement);
                }
            }
        });
    });

    function getDragAfterElement(column, y) {
        const draggableElements = [...column.querySelectorAll('.card:not(.dragging)')];

        return draggableElements.reduce((closest, child) => {
            const box = child.getBoundingClientRect();
            const offset = y - box.top - box.height / 2;
            if (offset < 0 && offset > closest.offset) {
                return { offset: offset, element: child };
            } else {
                return closest;
            }
        }, { offset: Number.NEGATIVE_INFINITY }).element;
    }
});
