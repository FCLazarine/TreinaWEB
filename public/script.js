const apiUrl = '/api/payables';

async function fetchPayables() {
  const response = await fetch(apiUrl);
  return await response.json();
}

async function addPayable(payable) {
  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payable)
  });
  return await response.json();
}

async function updatePayable(id, updates) {
  const response = await fetch(`${apiUrl}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates)
  });
  return await response.json();
}

async function deletePayable(id) {
  await fetch(`${apiUrl}/${id}`, {
    method: 'DELETE'
  });
}

function renderPayables(payables) {
  const tbody = document.querySelector('#payables-table tbody');
  tbody.innerHTML = '';
  payables.forEach(payable => {
    const tr = document.createElement('tr');

    const descTd = document.createElement('td');
    descTd.textContent = payable.description;
    tr.appendChild(descTd);

    const amountTd = document.createElement('td');
    amountTd.textContent = parseFloat(payable.amount).toFixed(2);
    tr.appendChild(amountTd);

    const dueDateTd = document.createElement('td');
    dueDateTd.textContent = new Date(payable.dueDate).toLocaleDateString();
    tr.appendChild(dueDateTd);

    const statusTd = document.createElement('td');
    statusTd.textContent = payable.status;
    statusTd.className = payable.status === 'paid' ? 'status-paid' : 'status-pending';
    tr.appendChild(statusTd);

    const actionsTd = document.createElement('td');

    if (payable.status !== 'paid') {
      const payBtn = document.createElement('button');
      payBtn.textContent = 'Marcar como Pago';
      payBtn.className = 'action-button pay';
      payBtn.addEventListener('click', async () => {
        await updatePayable(payable.id, { status: 'paid' });
        loadPayables();
      });
      actionsTd.appendChild(payBtn);
    }

    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = 'Excluir';
    deleteBtn.className = 'action-button delete';
    deleteBtn.addEventListener('click', async () => {
      if (confirm('Tem certeza que deseja excluir esta conta?')) {
        await deletePayable(payable.id);
        loadPayables();
      }
    });
    actionsTd.appendChild(deleteBtn);

    tr.appendChild(actionsTd);

    tbody.appendChild(tr);
  });
}

async function loadPayables() {
  const payables = await fetchPayables();
  renderPayables(payables);
}

document.getElementById('payable-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const description = e.target.description.value.trim();
  const amount = parseFloat(e.target.amount.value);
  const dueDate = e.target.dueDate.value;

  if (!description || isNaN(amount) || !dueDate) {
    alert('Por favor, preencha todos os campos corretamente.');
    return;
  }

  await addPayable({ description, amount, dueDate });
  e.target.reset();
  loadPayables();
});

loadPayables();
