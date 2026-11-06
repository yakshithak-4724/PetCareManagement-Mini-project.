
// =====================================
// COMMON FUNCTIONS
// =====================================

async function apiRequest(url, options = {}) {
    const response = await fetch(url, options);
    const responseText = await response.text();

    let result;

    try {
        result = responseText ? JSON.parse(responseText) : null;
    } catch {
        result = responseText;
    }

    if (!response.ok) {
        throw new Error(
            typeof result === 'string'
                ? result
                : result?.message || 'Something went wrong'
        );
    }

    return result;
}

function addText(container, label, value) {
    const p = document.createElement('p');
    p.textContent = `${label}: ${value ?? ''}`;
    container.appendChild(p);
}

// =====================================
// COMMON CRUD PAGE FUNCTION
// =====================================

function setupCrudPage(config) {
    const form = document.getElementById(config.formId);
    const list = document.getElementById(config.listId);

    // Do nothing if this is not the current page
    if (!form || !list) return;

    async function loadRecords() {
        try {
            const records = await apiRequest(config.endpoint);

            list.replaceChildren();

            if (!records || records.length === 0) {
                list.textContent = config.emptyMessage;
                return;
            }

            records.forEach(record => {
                const card = document.createElement('div');
                card.className = 'form-card';

                config.render(record, card);

                const deleteButton = document.createElement('button');
                deleteButton.type = 'button';
                deleteButton.textContent = 'Delete';

                deleteButton.addEventListener('click', async () => {
                    if (!confirm('Are you sure you want to delete this record?')) {
                        return;
                    }

                    try {
                        await apiRequest(
                            `${config.endpoint}/${record[config.idField]}`,
                            { method: 'DELETE' }
                        );

                        alert('Record deleted successfully!');
                        loadRecords();

                    } catch (error) {
                        alert('Error: ' + error.message);
                    }
                });

                card.appendChild(deleteButton);
                list.appendChild(card);
            });

        } catch (error) {
            list.textContent = 'Error: ' + error.message;
        }
    }

    // Add new record
    form.addEventListener('submit', async (event) => {
        event.preventDefault();

        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        try {
            await apiRequest(config.endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });

            alert(config.successMessage);
            form.reset();
            loadRecords();

        } catch (error) {
            alert('Error: ' + error.message);
        }
    });

    loadRecords();
}

// =====================================
// OWNERS MANAGEMENT
// =====================================

setupCrudPage({
    formId: 'ownerForm',
    listId: 'ownerList',
    endpoint: '/api/owners',
    idField: 'owner_id',
    emptyMessage: 'No owners registered yet.',
    successMessage: 'Owner added successfully!',

    render: (owner, card) => {
        const heading = document.createElement('h3');
        heading.textContent = owner.name;
        card.appendChild(heading);

        addText(card, 'Owner ID', owner.owner_id);
        addText(card, 'Email', owner.email);
        addText(card, 'Phone', owner.phone);
        addText(card, 'Address', owner.address);
    }
});

// =====================================
// PETS MANAGEMENT
// =====================================

setupCrudPage({
    formId: 'petForm',
    listId: 'petList',
    endpoint: '/api/pets',
    idField: 'pet_id',
    emptyMessage: 'No pets registered yet.',
    successMessage: 'Pet added successfully!',

    render: (pet, card) => {
        const heading = document.createElement('h3');
        heading.textContent = pet.pet_name;
        card.appendChild(heading);

        addText(card, 'Pet ID', pet.pet_id);
        addText(card, 'Species', pet.species);
        addText(card, 'Breed', pet.breed);
        addText(card, 'Age', pet.age);
        addText(card, 'Owner', pet.owner_name);
    }
});

// =====================================
// APPOINTMENTS MANAGEMENT
// =====================================

setupCrudPage({
    formId: 'appointmentForm',
    listId: 'appointmentList',
    endpoint: '/api/appointments',
    idField: 'appointment_id',
    emptyMessage: 'No appointments found.',
    successMessage: 'Appointment added successfully!',

    render: (appointment, card) => {
        const heading = document.createElement('h3');
        heading.textContent = appointment.pet_name;
        card.appendChild(heading);

        addText(card, 'Appointment ID', appointment.appointment_id);
        addText(card, 'Doctor', appointment.doctor_name);
        addText(card, 'Date', appointment.appointment_date);
        addText(card, 'Reason', appointment.reason);
        addText(card, 'Status', appointment.status);
    }
});

// =====================================
// MEDICAL RECORDS MANAGEMENT
// =====================================

setupCrudPage({
    formId: 'medicalForm',
    listId: 'medicalList',
    endpoint: '/api/medical-records',
    idField: 'record_id',
    emptyMessage: 'No medical records found.',
    successMessage: 'Medical record added successfully!',

    render: (record, card) => {
        const heading = document.createElement('h3');
        heading.textContent = record.pet_name;
        card.appendChild(heading);

        addText(card, 'Record ID', record.record_id);
        addText(card, 'Visit Date', record.visit_date);
        addText(card, 'Diagnosis', record.diagnosis);
        addText(card, 'Treatment', record.treatment);
        addText(card, 'Notes', record.notes);
    }
});

