const form = document.getElementById('add-item-form');
const itemInput = document.getElementById('item-input');
const formSubmitButton = document.getElementById('form-submit-button');
const filterContainer = document.getElementById('filter-container');
const filter = document.getElementById('filter-input');
const clearButton = document.getElementById('clear-button');
const list = document.querySelector('ul');

let editing = false;

createListFromStorage(list)
updateFilterAndClearVisibility(list);

form.addEventListener('submit', event => {
    event.preventDefault();
    const formData = new FormData(form);
    const item = formData.get('item').trim();
    const priority = formData.get('priority');
    const recurring = formData.get('recurring');
    itemInput.value = '';
    if (item.length === 0) {
        exitEditingMode();
        return;
    }
    for (listItem of list.children) {
        if (listItem.querySelector('.name-button').textContent === item) {
            exitEditingMode();
            return;
        }
    }
    if (editing) {
        let nameButton = document.querySelector('.editing');
        let items = getItemsFromStorage();
        let index = items.indexOf(nameButton.textContent);
        items[index] = item;
        setStorage(items);
        nameButton.textContent = item;
        exitEditingMode();
        filterVisibleItems();
        return;
    }
    addListItemToDOM(item);
    filterVisibleItems();

    let itemsFromStorage = getItemsFromStorage();
    itemsFromStorage.push(item);
    setStorage(itemsFromStorage)
});

filter.addEventListener('input', event => {
    let filterText = event.target.value.toLowerCase();
    filterVisibleItems(filterText);
});

clearButton.addEventListener('click', () => {
    exitEditingMode();
    document.querySelectorAll('li').forEach(item => item.remove());
    itemInput.focus();
    setStorage([]);
    updateFilterAndClearVisibility(list);
});

list.addEventListener('click', event => {
    const deleteButton = event.target.closest('.delete-button');
    const nameButton = event.target.closest('.name-button');

    if (nameButton) {
        exitEditingMode()
        nameButton.classList.add('editing');
        editing = true;
        itemInput.value = nameButton.textContent;
        formSubmitButton.textContent = 'Update Item';
        itemInput.focus();
        return;
    }

    if (deleteButton) {
        const nextListItem = deleteButton.parentElement.nextElementSibling;
        const previousListItem = deleteButton.parentElement.previousElementSibling;

        const deletedItem = deleteButton.parentElement.querySelector('.name-button').textContent;

        deleteButton.parentElement.remove();
        if (!document.querySelector('.editing')) {
            exitEditingMode();
        }

        if (nextListItem) {
            nextListItem.querySelector('.delete-button').focus();
        } else if (previousListItem) {
            previousListItem.querySelector('.delete-button').focus();
        } else {
            itemInput.focus();
        }

        updateFilterAndClearVisibility(list);

        removeItemFromStorage(deletedItem);
    }
});

function filterVisibleItems() {
    for (const listItem of list.children) {
        listItem.hidden = !listItem.querySelector('.name-button').textContent.toLowerCase().includes(filter.value);
    }
}

function exitEditingMode() {
    document.querySelectorAll('.name-button').forEach(item => item.classList.remove('editing'));
    formSubmitButton.textContent = 'Add Item';
    editing = false;
}

function addListItemToDOM(text) {
    const list = document.querySelector('ul');
    const listItem = document.createElement('li');

    const nameButton = document.createElement('button');
    nameButton.textContent = text;
    nameButton.className = 'name-button';

    listItem.appendChild(nameButton);

    const deleteButton = document.createElement('button');
    deleteButton.className = 'delete-button';

    const deleteButtonIcon = document.createElement('img');
    deleteButtonIcon.src = 'x.svg';
    deleteButtonIcon.alt = '';

    const deleteButtonText = document.createElement('span');
    deleteButtonText.textContent = "Delete Item";
    deleteButtonText.className = 'visually-hidden';

    deleteButton.appendChild(deleteButtonIcon);
    deleteButton.appendChild(deleteButtonText);

    listItem.appendChild(deleteButton);
    list.appendChild(listItem);

    updateFilterAndClearVisibility(list);
}

function updateFilterAndClearVisibility(list) {
    filterContainer.hidden = list.children.length === 0;
    clearButton.hidden = list.children.length === 0;
}

function getItemsFromStorage() {
    return JSON.parse(localStorage.getItem('items')) ?? [];
}

function setStorage(items) {
    localStorage.setItem('items', JSON.stringify(items));
}

function removeItemFromStorage(item) {
    let itemsFromStorage = getItemsFromStorage().filter(i => i !== item);
    setStorage(itemsFromStorage);
}

function createListFromStorage(list) {
    const itemsFromStorage = getItemsFromStorage();
    for (item of itemsFromStorage) {
        addListItemToDOM(item);
    }
}