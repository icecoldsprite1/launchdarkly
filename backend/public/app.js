const selector = document.getElementById('userSelector');
const list = document.getElementById('productsList');
const statusText = document.getElementById('algoStatus');
const userId = 'user-123';

async function loadData() {

    const res = await fetch(`/recommendations?userId=${userId}&userType=${selector.value}`);
    const json = await res.json();


    statusText.textContent = json.algorithm;
    

    list.replaceChildren();


    json.data.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';

        const text = document.createElement('span');
        text.textContent = `${product.name} - $${product.price}`;

        const btn = document.createElement('button');
        btn.textContent = 'Buy';
        btn.onclick = () => {
            fetch('/checkout', { 
                method: 'POST', 
                headers: { 'Content-Type': 'application/json' }, 
                body: JSON.stringify({ userId, productId: product.id }) 
            });
            alert('Item Bought, metric sent');
        };

        card.append(text, btn);
        list.appendChild(card);
    });
}


selector.onchange = loadData;
loadData();