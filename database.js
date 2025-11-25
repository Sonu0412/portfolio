document.addEventListener('DOMContentLoaded', () => {
    const dataTable = document.getElementById('data-table');
    const addForm = document.getElementById('add-form');
    const dataKey = 'contactData';
    let data = [];

    // --- Data Persistence Functions ---

    // Save data to localStorage and re-render the table
    function saveAndRender() {
        localStorage.setItem(dataKey, JSON.stringify(data));
        renderTable();
    }

    // Load data from localStorage or initial file
    async function loadData() {
        const localData = localStorage.getItem(dataKey);
        if (localData) {
            data = JSON.parse(localData);
        } else {
            try {
                const response = await fetch('data.json');
                data = await response.json();
                localStorage.setItem(dataKey, JSON.stringify(data));
            } catch (error) {
                console.error('Error fetching initial data:', error);
            }
        }
        renderTable();
    }

    // --- UI Rendering ---

    // Render table from the 'data' array
    function renderTable() {
        let tableHtml = '<table><thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Subject</th><th>Message</th><th>Actions</th></tr></thead><tbody>';
        if (data && data.length > 0) {
            data.forEach(item => {
                tableHtml += `
                    <tr data-id="${item.id}">
                        <td>${item.id}</td>
                        <td class="editable">${item.name}</td>
                        <td class="editable">${item.email}</td>
                        <td class="editable">${item.subject}</td>
                        <td class="editable">${item.message}</td>
                        <td>
                            <button class="edit-btn">Edit</button>
                            <button class="delete-btn">Delete</button>
                        </td>
                    </tr>
                `;
            });
        }
        tableHtml += '</tbody></table>';
        dataTable.innerHTML = tableHtml;
    }

    // --- Event Handlers ---

    // Handle Clicks on Edit, Save, and Delete buttons
    dataTable.addEventListener('click', (e) => {
        const target = e.target;
        const row = target.closest('tr');
        if (!row) return;

        const id = parseInt(row.dataset.id);

        if (target.classList.contains('edit-btn')) {
            // Enter edit mode
            const cells = row.querySelectorAll('.editable');
            cells.forEach(cell => cell.setAttribute('contenteditable', true));
            target.textContent = 'Save';
            target.classList.remove('edit-btn');
            target.classList.add('save-btn');
            row.style.backgroundColor = '#f2f2f2';
            cells[0].focus();
        } else if (target.classList.contains('save-btn')) {
            // Save changes
            const cells = row.querySelectorAll('.editable');
            const updatedItem = {
                id: id,
                name: cells[0].textContent,
                email: cells[1].textContent,
                subject: cells[2].textContent,
                message: cells[3].textContent
            };
            const index = data.findIndex(item => item.id === id);
            if (index !== -1) {
                data[index] = updatedItem;
            }
            saveAndRender(); // This will reset contenteditable and styles
        } else if (target.classList.contains('delete-btn')) {
            // Delete item
            if (confirm('Are you sure you want to delete this entry?')) {
                data = data.filter(item => item.id !== id);
                saveAndRender();
            }
        }
    });

    // Handle form submission for adding new data
    addForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const newName = document.getElementById('add-name').value;
        const newEmail = document.getElementById('add-email').value;
        const newSubject = document.getElementById('add-subject').value;
        const newMessage = document.getElementById('add-message').value;

        const newId = data.length > 0 ? Math.max(...data.map(item => item.id)) + 1 : 1;

        const newItem = {
            id: newId,
            name: newName,
            email: newEmail,
            subject: newSubject,
            message: newMessage
        };

        data.push(newItem);
        saveAndRender();
        addForm.reset();
    });

    // --- Initial Load ---
    loadData();
});
