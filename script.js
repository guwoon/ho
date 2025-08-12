document.addEventListener('DOMContentLoaded', () => {
    const board = document.getElementById('board');
    const addCardButtons = document.querySelectorAll('.add-card-btn');

    addCardButtons.forEach(button => {
        button.addEventListener('click', () => {
            const cardText = prompt("Enter card text:");
            if (cardText) {
                const card = createCard(cardText);
                const cardsContainer = button.parentElement.querySelector('.cards');
                cardsContainer.appendChild(card);
            }
        });
    });

    function createCard(text) {
        const card = document.createElement('div');
        card.className = 'card';
        card.draggable = true;
        card.innerHTML = `
            <span>${text}</span>
            <div class="card-buttons">
                <button class="edit-btn">Edit</button>
                <button class="delete-btn">Delete</button>
            </div>
        `;

        card.querySelector('.edit-btn').addEventListener('click', () => {
            const newText = prompt("Enter new text:", text);
            if (newText) {
                card.querySelector('span').innerText = newText;
            }
        });

        card.querySelector('.delete-btn').addEventListener('click', () => {
            card.remove();
        });

        card.addEventListener('dragstart', () => {
            card.classList.add('dragging');
        });

        card.addEventListener('dragend', () => {
            card.classList.remove('dragging');
        });

        return card;
    }

    const columns = document.querySelectorAll('.cards');

    columns.forEach(column => {
        column.addEventListener('dragover', e => {
            e.preventDefault();
            const afterElement = getDragAfterElement(column, e.clientY);
            const draggable = document.querySelector('.dragging');
            if (afterElement == null) {
                column.appendChild(draggable);
            } else {
                column.insertBefore(draggable, afterElement);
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
